# JOY ELECTRONICS

Production web application for **JOY ELECTRONICS** (Zamin Uthukuli, Pollachi - 642004) built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase** (Postgres, Auth, Storage, RLS, Realtime), and **MSG91 / Twilio** SMS alerts.

---

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` (see Sections 2 & 4 below), then run:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Scripts
- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm test` — Run unit tests (`node --test`)

### Guest Booking Tracking Secret (`BOOKING_TRACK_SECRET`)
Guest booking tracking links (`/book-service?track=...`) are signed with HMAC-SHA256 using `BOOKING_TRACK_SECRET` (minimum 32 characters).
- Generate a secret:
  ```bash
  openssl rand -hex 32
  ```
- Set `BOOKING_TRACK_SECRET=<generated-hex>` in `.env.local` and in your Vercel Environment Variables.
- In production (`NODE_ENV=production`), if `BOOKING_TRACK_SECRET` is missing or shorter than 32 characters, token creation fails with `"Not configured"` and `POST /api/bookings` omits the tracking link instead of issuing insecure tokens. In development, a clear warning is logged and a fixed dev-only secret is used.

---

## 2. Supabase Setup

1. Create a new project in [Supabase](https://supabase.com).
2. In **Project Settings → API**, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side; never expose as `NEXT_PUBLIC_*`)
3. Open **SQL Editor** in Supabase and run these files in exact order:
   1. `supabase/migrations/0001_initial_schema.sql` (enums, tables, `JE-YYYY-NNN` atomic booking sequence, `protect_profile_role()` trigger, indexes)
   2. `supabase/migrations/0002_rls_and_storage.sql` (Row Level Security on every table, `product-images` & `booking-images` storage buckets, Realtime publication)
   3. `supabase/seed.sql` (10 core services, 6 product categories, exact store settings, and `S. Andrew Ravikumar` tech expert profile)
4. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production URL (e.g. `https://joyelectronics.in` or `http://localhost:3000` locally).
   - Add **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://yourdomain.com/auth/callback`
     - `https://yourdomain.com/reset-password`

---

## 3. Creating the First Admin User

Admin privileges are stored in `public.profiles.role`. Self-promotion is blocked by both Row Level Security and the `protect_profile_role()` Postgres trigger.

1. Register an account normally on `/signup` and verify the email address.
2. In the **Supabase SQL Editor**, promote that user to `admin`:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'owner@yourdomain.com';
```

3. Sign out and sign back in on `/login`, then visit `/admin`.

---

## 4. SMS Setup (MSG91 DLT for India & Twilio Fallback)

### Option A: MSG91 (Recommended for India)
In India, TRAI regulations require **DLT registration** before sending transactional SMS:
1. Register your business entity on a DLT portal (e.g. Jio, Airtel, Vodafone Idea, BSNL) and get your **Entity ID**.
2. Register a 6-character **Sender ID / Header** (e.g. `JOYELC`).
3. Submit and approve your DLT transactional template matching the variables sent by `src/lib/sms/msg91.ts`:
   - Variables: `##booking_id##`, `##customer##`, `##phone##`, `##service##`, `##brand##`, `##address##`, `##problem##`, `##date##`, `##slot##`
   - Optional customer confirmation template: `SMS_CUSTOMER_TEMPLATE_ID`
4. Configure `.env.local` / Vercel Environment Variables:
   ```env
   SMS_PROVIDER=msg91
   SMS_API_KEY=your_msg91_authkey
   SMS_SENDER_ID=JOYELC
   SMS_TEMPLATE_ID=your_approved_dlt_template_id
   SMS_CUSTOMER_TEMPLATE_ID=optional_customer_template_id
   SMS_NOTIFY_NUMBER=9994790449
   ```

### Option B: Switch to Twilio
Change `SMS_PROVIDER` to `twilio` and set Twilio credentials:
```env
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxx
TWILIO_FROM_NUMBER=+1xxxxxxxxxx
SMS_NOTIFY_NUMBER=9994790449
```

> **Failure Resilience**: If SMS credentials are missing or the provider rejects a send, the customer booking still succeeds and saves to Postgres. Every attempt is recorded in `notification_logs`, and `/admin` displays an **SMS alert** banner with a **Retry SMS** action under `/admin/notifications`.

---

## 5. Deploy to Vercel with GitHub

1. Push this repository to GitHub (`.env.local` is ignored by `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com).
3. Add all variables from `.env.example` under **Project Settings → Environment Variables** (Production & Preview).
4. Set `NEXT_PUBLIC_SITE_URL` to your deployed `https://...` URL and `BOOKING_TRACK_SECRET` to a random 32+ character hex string (`openssl rand -hex 32`).
5. Deploy.
6. Connect your custom domain in **Vercel → Settings → Domains**, then update **Supabase → Authentication → URL Configuration** with your custom domain's `/auth/callback` and `/reset-password` URLs.
