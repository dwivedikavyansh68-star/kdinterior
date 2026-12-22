# KD Interior — Turnkey Interior Design & Furnishing Website

Welcome! This project is a complete, production-ready website and owner admin dashboard built for **KD Interior** (*"From Design to Complete Furnishing, Under One Roof"*).

It is written so you do **not** need to be a developer to update prices, photos, services, blog posts, enquiries, or contact details.

---

## 1. Quick Start on Your Computer (Local Testing)

1. Open a terminal inside the `kd-interior` folder.
2. Copy `.env.example` to `.env` (already prepared locally).
3. Install packages *(first time only)*:
   ```bash
   npm install
   ```
4. Create the local database & starter sample data:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Start the website:
   ```bash
   npm run dev
   ```
6. Open your browser to **http://localhost:3000**
7. Open the Owner Admin Panel at **http://localhost:3000/admin**
   *(Sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` saved in your `.env` file.)*

> **Important honesty & safety defaults:**
> - Starter rates are tagged **SAMPLE**.
> - Public estimate prices start **OFF** so visitors do not see placeholder numbers. Once you review and update your real rates in **Admin → Rate Card & Prices**, toggle **Public Prices: ON**.
> - Testimonials and statistics stay **automatically hidden** on the public site until you add real verified entries in **Admin**.
> - All stock/sample room photos carry a **Sample design** badge until replaced.

---

## 2. Where Business Details Live

- **Single code config file:** `src/config/site.ts`
- **Editable without code (recommended):** Sign in to `/admin/settings` to update:
  - Brand name, tagline, phone, WhatsApp message, email
  - City, service area, full address, working hours, Google Maps embed link
  - About Us story & team members
  - Payment milestone schedule shown inside Quotation PDFs
  - Optional real public statistics strip

---

## 3. Running Automated Tests

```bash
npm test
```
This verifies the Smart Cost Estimator calculation engine (Indian ₹ formatting, room/item math, design fee, labour, GST toggle, ±range %, 3-tier comparison, budget delta, and savings suggestions).

---

## 4. Putting the Website Live on Vercel (Simple Steps)

Vercel runs Next.js websites effortlessly. Because Vercel serverless storage is temporary, switch the database from SQLite (local) to **PostgreSQL** (cloud) first:

### Step A: Create a free PostgreSQL database
- Sign up on **Neon** (https://neon.tech) or **Supabase** (https://supabase.com) and create a new project.
- Copy the **PostgreSQL connection string** (`postgresql://...`).

### Step B: Switch Prisma schema to PostgreSQL
1. Replace `prisma/schema.prisma` with the contents of `prisma/schema.postgresql.prisma` (already included for you!).
2. Put your PostgreSQL connection string into `DATABASE_URL` inside `.env` (temporarily to push schema) and run:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

### Step C: Optional Cloud Uploads & Email Alerts
- **Cloudinary (recommended for photos & private floor plans):**
  Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
  Customer floor plans and site photos are uploaded using `type: "authenticated"` so they are **never** public URLs.
- **Email Alerts (Resend recommended):**
  Add `RESEND_API_KEY` and `EMAIL_FROM`. Every new enquiry and site visit alerts `kdinterior789@gmail.com` and sends a confirmation to the customer.
  *(If you leave email keys blank, emails safely print to the server log instead of failing.)*

### Step D: Deploy on Vercel
1. Push the `kd-interior` folder to a private GitHub repository.
2. Log in to **https://vercel.com**, click **Add New → Project**, and select your repository.
3. Under **Environment Variables**, paste every key from `.env.example` (with a strong random `SESSION_SECRET` and your production `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
4. Click **Deploy**!

---

## 5. Simple Daily Owner Guide (`/admin`)

- **Dashboard:** See new enquiries, upcoming site visits, active pipeline value, and popular rooms.
- **Enquiries:** Search by Request ID/name/phone, filter by status, download **private customer floor plans**, add private follow-up notes, export all enquiries to **CSV** for Excel, edit line items to create a **Final Quotation PDF** (with Payment Milestones), and copy the customer's **Private Progress Link** to share live site photos.
- **Site Visits:** Confirm, complete, or cancel scheduled site visits.
- **Rate Card & Prices:** Edit every item's Basic/Premium/Luxury price, fees, GST, and ±range. Flip **Public Prices: ON** when ready.
- **Gallery / Projects / Services / Blog / FAQs / Testimonials:** Replace sample designs with your real photographed work anytime.
- **Referrals:** View friend/family referrals submitted via `/referral`.

---

## 6. Security & Privacy Built In
- Password hashing with `bcryptjs` (cost 12)
- HTTP-only, signed HMAC `SameSite=Lax` admin session cookies
- Zod validation on every form & API route
- Rate limiting on login, tracking, enquiries, site visits, referrals, and file uploads
- Honeypot & timing spam protection on public forms
- Customer files stored privately outside `public/` (or Cloudinary authenticated mode) — downloadable only by signed-in admins
- Track My Request returns **only** status label and updated date (zero personal data exposed)
- Safe CSV export escaping against spreadsheet formula injection
- Security HTTP headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`)
