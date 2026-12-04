-- =============================================================================
-- JOY ELECTRONICS — Migration 0002: Row Level Security, Storage Buckets, Realtime
-- =============================================================================

-- Helper: checks whether the current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_disabled = FALSE
  );
$$;

-- -----------------------------------------------------------------------------
-- Enable RLS on ALL tables
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Profiles Policies
-- -----------------------------------------------------------------------------
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- -----------------------------------------------------------------------------
-- Login Events & User Sessions Policies (server-inserted via service role)
-- -----------------------------------------------------------------------------
CREATE POLICY "login_events_select_own_or_admin"
  ON public.login_events FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "user_sessions_select_own_or_admin"
  ON public.user_sessions FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- -----------------------------------------------------------------------------
-- Public Content Policies (site_settings, expert_profile, services, products)
-- -----------------------------------------------------------------------------
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "site_settings_admin_write"
  ON public.site_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "expert_profile_public_read"
  ON public.expert_profile FOR SELECT
  USING (TRUE);

CREATE POLICY "expert_profile_admin_write"
  ON public.expert_profile FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "services_public_read_active"
  ON public.services FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "services_admin_write"
  ON public.services FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "products_public_read_active"
  ON public.products FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "products_admin_write"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- Service Bookings Policies (guests insert via server route; users read own)
-- -----------------------------------------------------------------------------
CREATE POLICY "service_bookings_select_own_or_admin"
  ON public.service_bookings FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "service_bookings_admin_all"
  ON public.service_bookings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- Reviews Policies (public reads approved only; users read own; inserts via server)
-- -----------------------------------------------------------------------------
CREATE POLICY "reviews_public_approved_or_own_or_admin"
  ON public.reviews FOR SELECT
  USING (status = 'approved' OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reviews_admin_all"
  ON public.reviews FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- Admin-only Operational Tables (inserts via server routes)
-- -----------------------------------------------------------------------------
CREATE POLICY "product_enquiries_admin_read"
  ON public.product_enquiries FOR SELECT
  USING (public.is_admin());

CREATE POLICY "contact_messages_admin_all"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "notification_logs_admin_all"
  ON public.notification_logs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- Storage Buckets & Policies
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('booking-images', 'booking-images', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read for product-images; admin write/delete
CREATE POLICY "product_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "product_images_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "product_images_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "product_images_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'product-images' AND public.is_admin());

-- Private booking-images: admin read/delete only (uploads & signed URLs via server)
CREATE POLICY "booking_images_admin_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'booking-images' AND public.is_admin());

CREATE POLICY "booking_images_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'booking-images' AND public.is_admin());

-- -----------------------------------------------------------------------------
-- Realtime Publication for Admin Live Alerts
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.service_bookings;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notification_logs;
  END IF;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
