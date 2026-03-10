# Gallery Wall Approval — Setup Guide

A customer-facing approval tool for gallery wall designs, built with Next.js and Supabase.

---

## What you'll need

- Node.js (you already have this)
- A free Supabase account → https://supabase.com
- 10–15 minutes

---

## Step 1 — Create your Supabase project

1. Go to https://supabase.com and sign up / log in
2. Click **New project**
3. Give it a name (e.g. "gallery-approval"), choose a region close to you, set a database password
4. Wait ~2 minutes for it to provision

---

## Step 2 — Set up the database

1. In your Supabase project, go to **SQL Editor** (left sidebar)
2. Click **New query**
3. Open the file `supabase/schema.sql` from this project
4. Copy the entire contents and paste it into the SQL editor
5. Click **Run**

You should see a success message. This creates:
- A `projects` table (one row per customer)
- A `submissions` table (stores customer responses)
- A `designs` storage bucket (for your image files)

---

## Step 3 — Get your API keys

1. In Supabase, go to **Project Settings** (gear icon, bottom left)
2. Click **API**
3. You'll see two values you need:
   - **Project URL** — looks like `https://xxxxxxxxxxxx.supabase.co`
   - **anon public key** — a long string starting with `eyJ...`

---

## Step 4 — Configure the app

1. In this project folder, duplicate `.env.example` and rename it `.env.local`
2. Open `.env.local` and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Step 5 — Install and run

Open a terminal in this project folder and run:

```bash
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

---

## Step 6 — Upload a design image

1. In Supabase, go to **Storage** (left sidebar)
2. Click the **designs** bucket
3. Click **Upload file** and upload your gallery wall image (JPG or PNG)
4. Click the uploaded file, then click **Get URL** → copy the public URL

---

## Step 7 — Create your first customer project

For now, you add customers directly in Supabase (the internal admin tool will handle this later):

1. In Supabase, go to **Table Editor** → `projects`
2. Click **Insert row**
3. Fill in:
   - `customer_name` — e.g. `Sarah Johnson`
   - `customer_email` — e.g. `sarah@example.com`
   - `design1_name` — e.g. `The Symmetrical Edit`
   - `design1_image_url` — the public URL from Step 6
   - `design2_name` — e.g. `The Organic Cluster`
   - `design2_image_url` — the public URL of the second image
4. Leave `token` and `status` as their defaults
5. Click **Save**

---

## Step 8 — Get the customer link

1. In Supabase, go to **Table Editor** → `projects`
2. Find your new row and copy the `token` value (e.g. `a1b2c3d4e5f6`)
3. The customer's link is: `http://localhost:3000/approve/a1b2c3d4e5f6`

Send that link to your customer. They'll see their designs, can approve and leave feedback, and when they submit, their response is saved to the `submissions` table.

---

## Viewing customer responses

1. In Supabase, go to **Table Editor** → `submissions`
2. You'll see each response with the approved design, feedback text, and frame notes

The `frame_notes` column is JSON — click into a row to see the full structured notes.

---

## Project structure

```
src/
  app/
    approve/[token]/page.tsx   ← Customer-facing approval page
    api/
      projects/route.ts        ← Fetches project by token
      approve/route.ts         ← Saves customer submission
  lib/
    supabase.ts                ← Supabase client + types
supabase/
  schema.sql                   ← Run this once to set up your database
.env.example                   ← Copy to .env.local and fill in your keys
```

---

## Next steps

- **Internal admin tool** — Create and manage projects, view all submissions with a nice UI
- **Email notifications** — Notify your team when a customer submits
- **Custom branding** — Swap "Frame & Form" for your actual business name
