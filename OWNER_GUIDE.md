# JOY ELECTRONICS — Owner Guide

Welcome to your website management console at `/admin`. Sign in with your admin email and password on `/login`, then click **Admin** in the top navigation bar.

---

## 1. Adding & Editing Products
1. Open **Admin → Products & Services** (`/admin/products`).
2. Fill in **Name**, **Category** (`Televisions`, `Smart TVs`, `Speakers`, `Home Theatre Systems`, `Audio Systems`, `Accessories`), **Price** (optional — leave blank to display *"Price on enquiry"*), **Availability**, **Description**, and upload a product photo (`JPG`, `PNG`, or `WEBP`, max `5 MB`).
3. Click **Add Product**. It appears immediately on `/products`.
4. To edit or hide an item temporarily, click **Edit**, uncheck *Visible on public /products page*, and save.
5. Switch to the **Services** tab on the same page to add, edit, reorder (`↑` / `↓`), or remove repair services.

## 2. Viewing Customers & Login Activity
1. Open **Admin → Users** (`/admin/users`).
2. Search by name, email, or phone number, or filter by Customers / Admins / Disabled.
3. Click **History** on any user to view their **Login History** (`signup`, `login`, `logout`) and linked **Booking History**.
4. Click **Disable** to block an abusive account from signing in (reversible at any time with **Enable**).

## 3. Managing Service Bookings
1. Open **Admin → Bookings** (`/admin/bookings`). New bookings also trigger a live banner at the top of the Admin console.
2. Search by booking ID (`JE-2026-001`), customer name, or mobile number, or filter by service and status.
3. Tap **Call** or **WhatsApp** to contact the customer with one tap.
4. Click **Details** to view the full address, problem description, and uploaded TV photo, update the **Status** (`Pending`, `Confirmed`, `Technician Assigned`, `In Progress`, `Completed`, `Cancelled`), assign a technician, adjust the date/slot, or save internal notes.

## 4. Moderating Customer Reviews
1. Open **Admin → Reviews** (`/admin/reviews`).
2. New reviews submitted on `/reviews` arrive as **Pending** and are hidden from the public until approved.
3. Click **Approve** to publish a review (the public average rating updates automatically), **Reject** to hide it, or the trash icon to delete it.

## 5. Receiving Notifications & Retrying Failed SMS
1. Whenever a customer submits `/book-service`, an SMS alert is dispatched to your configured notification number (`9994790449` by default).
2. If an SMS fails or credentials are not configured yet, a yellow banner appears at the top of `/admin`.
3. Open **Admin → Notifications** (`/admin/notifications`) to inspect the exact message and provider response, and click **Retry SMS** once resolved.

## 6. Editing Business & Tech Expert Details
1. Open **Admin → Settings** (`/admin/settings`).
2. Update your primary/secondary phone numbers, WhatsApp number, booking SMS notification number, store address, Google Maps link, opening hours (leave empty until ready to publish), social links, or custom logo.
3. In the **Our Tech Expert Profile** section below it, edit **S. Andrew Ravikumar**'s name, years of experience, role title, bio, experience bullet points, or upload a photo.
4. Click **Save All Settings** — the public Home, About, Contact, and Footer pages update automatically.

## 7. Deploying Updates
1. Make code updates locally and test with `npm run typecheck && npm run build`.
2. Commit and push to your `main` branch on GitHub:
   ```bash
   git add .
   git commit -m "Describe your update"
   git push origin main
   ```
3. Vercel automatically builds and deploys the updated site.
