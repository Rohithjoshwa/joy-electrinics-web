-- =============================================================================
-- JOY ELECTRONICS — Migration 0001: Initial Schema, Sequences, Triggers, Indexes
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('customer', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.login_event_type AS ENUM ('signup', 'login', 'logout');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM (
    'Pending',
    'Confirmed',
    'Technician Assigned',
    'In Progress',
    'Completed',
    'Cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.service_mode AS ENUM ('home_service', 'shop_visit');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.review_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.sms_status AS ENUM ('pending', 'sent', 'failed', 'not_configured');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- Shared updated_at trigger function
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. Profiles (linked to auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile TEXT NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  email TEXT NOT NULL,
  address TEXT,
  area_city TEXT,
  role public.user_role NOT NULL DEFAULT 'customer',
  is_disabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_mobile ON public.profiles(mobile);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Block self-promotion or self-disabling from non-service-role sessions
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.is_disabled IS DISTINCT FROM OLD.is_disabled) THEN
    IF current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role'
       AND current_user NOT IN ('postgres', 'supabase_admin') THEN
      RAISE EXCEPTION 'Forbidden: role and account status can only be modified by backend administrators.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- Auto-create profile on auth.users signup (never trusts client role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_mobile TEXT;
BEGIN
  v_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), 'Customer');
  v_mobile := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'mobile'), ''), '9000000000');
  IF v_mobile !~ '^[6-9][0-9]{9}$' THEN
    v_mobile := '9000000000';
  END IF;

  INSERT INTO public.profiles (id, full_name, mobile, email, role)
  VALUES (NEW.id, v_name, v_mobile, COALESCE(NEW.email, ''), 'customer')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. Login Events & Active Sessions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.login_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type public.login_event_type NOT NULL,
  ip_hash TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_events_user_id ON public.login_events(user_id);
CREATE INDEX IF NOT EXISTS idx_login_events_created_at ON public.login_events(created_at DESC);

CREATE TABLE IF NOT EXISTS public.user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_active ON public.user_sessions(user_id, is_active);

-- -----------------------------------------------------------------------------
-- 3. Site Settings & Tech Expert Profile (singleton rows)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'JOY ELECTRONICS',
  tagline TEXT NOT NULL DEFAULT 'Your Trusted Partner for TV Sales, Repair & Audio Solutions',
  description TEXT NOT NULL DEFAULT 'TV sales; TV repair (LED, LCD, Smart TV); home electronics repair; audio system and speaker sales and servicing; installation; general electronics support',
  primary_phone TEXT NOT NULL DEFAULT '9994790449' CHECK (primary_phone ~ '^[6-9][0-9]{9}$'),
  secondary_phone TEXT NOT NULL DEFAULT '9488517449' CHECK (secondary_phone ~ '^[6-9][0-9]{9}$'),
  whatsapp_number TEXT NOT NULL DEFAULT '9994790449' CHECK (whatsapp_number ~ '^[6-9][0-9]{9}$'),
  notify_number TEXT NOT NULL DEFAULT '9994790449' CHECK (notify_number ~ '^[6-9][0-9]{9}$'),
  address TEXT NOT NULL DEFAULT 'Zamin Uthukuli, Pollachi - 642004',
  maps_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=Zamin+Uthukuli%2C+Pollachi+-+642004',
  opening_hours JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  logo_url TEXT,
  product_categories JSONB NOT NULL DEFAULT '["Televisions","Smart TVs","Speakers","Home Theatre Systems","Audio Systems","Accessories"]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.expert_profile (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL DEFAULT 'S. Andrew Ravikumar',
  years_experience TEXT NOT NULL DEFAULT '15+ years',
  role_title TEXT NOT NULL DEFAULT 'Founder & Owner of JOY ELECTRONICS',
  bio TEXT NOT NULL DEFAULT 'Visit the store in Zamin Uthukuli, Pollachi - 642004.',
  experience_items JSONB NOT NULL DEFAULT '["15+ years of experience","Founder and Owner of JOY ELECTRONICS","Technician at Shanthi School, Pollachi","Visit the store in Zamin Uthukuli, Pollachi - 642004"]'::jsonb,
  photo_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_expert_profile_updated_at ON public.expert_profile;
CREATE TRIGGER trg_expert_profile_updated_at
  BEFORE UPDATE ON public.expert_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Services
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  icon_name TEXT NOT NULL DEFAULT 'Tv',
  image_url TEXT,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_sort ON public.services(sort_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Products & Enquiries
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  category TEXT NOT NULL CHECK (category IN (
    'Televisions',
    'Smart TVs',
    'Speakers',
    'Home Theatre Systems',
    'Audio Systems',
    'Accessories'
  )),
  description TEXT NOT NULL,
  price NUMERIC(10, 2) CHECK (price IS NULL OR price >= 0),
  availability TEXT NOT NULL DEFAULT 'Available at store' CHECK (availability IN ('Available at store', 'Limited stock', 'Order on request', 'Out of stock')),
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_active ON public.products(category, is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.product_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  category TEXT,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_enquiries_created_at ON public.product_enquiries(created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. Service Bookings & Collision-Free JE-YYYY-NNN Generator
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.booking_counters (
  year INTEGER PRIMARY KEY,
  last_seq INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.service_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_number TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile TEXT NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  alternate_phone TEXT CHECK (alternate_phone IS NULL OR alternate_phone = '' OR alternate_phone ~ '^[6-9][0-9]{9}$'),
  email TEXT,
  service_type public.service_mode NOT NULL DEFAULT 'home_service',
  address TEXT,
  area_city TEXT,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  tv_brand TEXT NOT NULL CHECK (char_length(trim(tv_brand)) >= 1),
  tv_model TEXT,
  problem_description TEXT NOT NULL CHECK (char_length(trim(problem_description)) >= 5),
  preferred_date DATE,
  time_slot TEXT,
  image_path TEXT,
  status public.booking_status NOT NULL DEFAULT 'Pending',
  assigned_technician TEXT,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_home_service_address CHECK (
    service_type <> 'home_service' OR (address IS NOT NULL AND char_length(trim(address)) >= 5)
  )
);

CREATE INDEX IF NOT EXISTS idx_bookings_number ON public.service_bookings(booking_number);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.service_bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.service_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.service_bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_mobile ON public.service_bookings(mobile);

CREATE OR REPLACE FUNCTION public.generate_booking_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year INTEGER;
  v_seq INTEGER;
BEGIN
  IF NEW.booking_number IS NULL OR NEW.booking_number = '' THEN
    v_year := EXTRACT(YEAR FROM TIMEZONE('Asia/Kolkata', NOW()))::INTEGER;
    INSERT INTO public.booking_counters (year, last_seq)
    VALUES (v_year, 1)
    ON CONFLICT (year) DO UPDATE
      SET last_seq = public.booking_counters.last_seq + 1
    RETURNING last_seq INTO v_seq;

    NEW.booking_number := 'JE-' || v_year::TEXT || '-' || LPAD(v_seq::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_generate_booking_number ON public.service_bookings;
CREATE TRIGGER trg_generate_booking_number
  BEFORE INSERT ON public.service_bookings
  FOR EACH ROW EXECUTE FUNCTION public.generate_booking_number();

DROP TRIGGER IF EXISTS trg_service_bookings_updated_at ON public.service_bookings;
CREATE TRIGGER trg_service_bookings_updated_at
  BEFORE UPDATE ON public.service_bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Reviews & Contact Messages
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL CHECK (char_length(trim(author_name)) >= 2),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK (char_length(trim(comment)) >= 5),
  service_name TEXT,
  status public.review_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON public.reviews(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  phone TEXT NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  email TEXT,
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 5),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages(created_at DESC);

-- -----------------------------------------------------------------------------
-- 8. Notification Logs (SMS Delivery Audit)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.service_bookings(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'sms',
  provider TEXT NOT NULL,
  message_body TEXT NOT NULL,
  status public.sms_status NOT NULL DEFAULT 'pending',
  provider_response JSONB,
  error_message TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_booking_status ON public.notification_logs(booking_id, status);
CREATE INDEX IF NOT EXISTS idx_notification_logs_created_at ON public.notification_logs(created_at DESC);

DROP TRIGGER IF EXISTS trg_notification_logs_updated_at ON public.notification_logs;
CREATE TRIGGER trg_notification_logs_updated_at
  BEFORE UPDATE ON public.notification_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
