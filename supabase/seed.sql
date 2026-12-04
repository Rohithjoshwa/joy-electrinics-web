-- =============================================================================
-- JOY ELECTRONICS — Initial Seed Data (Exact Business Facts Only)
-- =============================================================================

-- 1. Site Settings (no invented hours, prices, or testimonials)
INSERT INTO public.site_settings (
  id,
  business_name,
  tagline,
  description,
  primary_phone,
  secondary_phone,
  whatsapp_number,
  notify_number,
  address,
  maps_url,
  opening_hours,
  social_links,
  product_categories
)
VALUES (
  1,
  'JOY ELECTRONICS',
  'Your Trusted Partner for TV Sales, Repair & Audio Solutions',
  'TV sales; TV repair (LED, LCD, Smart TV); home electronics repair; audio system and speaker sales and servicing; installation; general electronics support',
  '9994790449',
  '9488517449',
  '9994790449',
  '9994790449',
  'Zamin Uthukuli, Pollachi - 642004',
  'https://www.google.com/maps/search/?api=1&query=Zamin+Uthukuli%2C+Pollachi+-+642004',
  '[]'::jsonb,
  '{}'::jsonb,
  '["Televisions","Smart TVs","Speakers","Home Theatre Systems","Audio Systems","Accessories"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 2. Tech Expert Profile (exact verified facts only)
INSERT INTO public.expert_profile (
  id,
  name,
  years_experience,
  role_title,
  bio,
  experience_items
)
VALUES (
  1,
  'S. Andrew Ravikumar',
  '15+ years',
  'Founder and Owner of JOY ELECTRONICS',
  'Visit the store in Zamin Uthukuli, Pollachi - 642004.',
  '["15+ years of experience","Founder and Owner of JOY ELECTRONICS","Technician at Shanthi School, Pollachi","Visit the store in Zamin Uthukuli, Pollachi - 642004"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 3. 10 Core Services
INSERT INTO public.services (slug, name, icon_name, description, sort_order, is_active)
VALUES
  ('led-tv-repair', 'LED TV Repair', 'Tv', 'Component-level LED TV diagnostics, backlight replacement, motherboard service and panel troubleshooting.', 1, TRUE),
  ('lcd-tv-repair', 'LCD TV Repair', 'Monitor', 'Reliable LCD TV repair including inverter board, T-Con, power supply and display restoration.', 2, TRUE),
  ('smart-tv-troubleshooting', 'Smart TV Troubleshooting', 'Wifi', 'Software updates, Wi-Fi connectivity fixes, OS boot issues, HDMI/port repairs and smart app support.', 3, TRUE),
  ('tv-display-problems', 'TV Display Problems', 'Sliders', 'Diagnosis and repair for no-display, dim screen, vertical lines, flickering or color distortion issues.', 4, TRUE),
  ('tv-power-issues', 'TV Power Issues', 'Zap', 'Repairing standby blinking, sudden shutdowns, power board faults and voltage surge damage.', 5, TRUE),
  ('tv-installation', 'TV Installation', 'Wrench', 'Precision wall-mounting, bracket alignment, cable routing and initial setup for TVs at home or office.', 6, TRUE),
  ('audio-system-repair', 'Audio System Repair', 'Music', 'Amplifier, receiver and home theatre audio diagnostics, distortion fixes and circuit servicing.', 7, TRUE),
  ('speaker-repair', 'Speaker Repair', 'Speaker', 'Speaker cone, voice coil, crossover and terminal repairs for crisp, balanced sound output.', 8, TRUE),
  ('home-electronics-repair', 'Home Electronics Repair', 'Cpu', 'Dependable servicing and fault finding for everyday household electronic appliances and accessories.', 9, TRUE),
  ('general-electronics-troubleshooting', 'General Electronics Troubleshooting', 'ShieldCheck', 'Hands-on testing, fault isolation and practical technical guidance for electronic devices.', 10, TRUE)
ON CONFLICT (slug) DO NOTHING;
