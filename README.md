# MyCloud Vault — Private Personal Cloud Storage

A full-stack, responsive personal cloud storage web application built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Supabase** — designed to run at **₹0 cost** on Supabase Free Tier + Vercel Hobby Tier.

---

## 1. Free-Tier Limits & Capabilities (Verified)

| Service | Resource | Free-Tier Limit | Notes |
| --- | --- | --- | --- |
| **Supabase** | File Storage (Buckets) | **1 GB** | Private `vault-files` bucket |
| **Supabase** | Max Single File Upload | **50 MB** | Enforced in both frontend validation & Storage bucket |
| **Supabase** | PostgreSQL Database | **500 MB** | Stores only metadata (`files`, `folders`, `profiles`, etc.) |
| **Supabase** | Monthly Egress | **5 GB / month** | Outbound file downloads & previews |
| **Supabase** | Auth MAUs | **50,000 / month** | Email/password + username lookup |
| **Supabase** | Inactivity Pause | **7 days** | Pauses after 7 days of zero requests; unpause anytime in dashboard |
| **Vercel** | Hobby Bandwidth | **100 GB / month** | Non-commercial personal use |

---

## 2. Project Structure

```
mycloud-vault/
├── supabase/
│   ├── schema.sql        # PostgreSQL tables, indexes, triggers, RLS, RPCs
│   └── storage.sql       # Private 'vault-files' bucket + Storage RLS policies
├── src/
│   ├── components/       # Layout, FileBrowser, FilePreviewModal, Modals, UploadProgressPanel
│   ├── context/          # AuthContext, VaultContext, ThemeContext, ToastContext
│   ├── lib/              # Supabase client & Free-Tier constants
│   ├── pages/            # Login, Register, Dashboard, MyFiles, MyFolders, Categories, Storage, Profile, Settings
│   ├── services/         # Supabase Storage & DB operations (signed URLs, XHR progress, CRUD)
│   ├── types/            # TypeScript interfaces
│   └── utils/            # File categorization, formatting, validation
├── .env.example          # Environment variable template
└── vercel.json           # SPA rewrite rules for Vercel
```

---

## 3. Supabase Setup (Step-by-Step)

1. Go to [supabase.com](https://supabase.com) and create a **free account** and **New Project**.
2. Open **SQL Editor** in your Supabase dashboard:
   - Paste and run [`supabase/schema.sql`](supabase/schema.sql).
   - Paste and run [`supabase/storage.sql`](supabase/storage.sql).
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)
   > **Security Rule:** NEVER use or expose the `service_role` key in the frontend.
4. (Optional for instant sign-up without email confirmation) Go to **Authentication → Providers → Email** and disable **Confirm email** if you want immediate login right after registering `charan`.

---

## 4. Local Development

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your Supabase credentials in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL shown in the terminal, click **Create Vault** (`/register`), and register your account (e.g. username `charan`, your email, and password `cherry@143`). Afterwards, you can sign in using either your **username** (`charan`) or **email**.

---

## 5. Deploy to Vercel (Free Tier)

1. Push this repository to GitHub (make sure `.env` is NOT committed — it is already in `.gitignore`).
2. Go to [vercel.com](https://vercel.com), import your GitHub repository, and choose **Vite** as the framework preset.
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. `vercel.json` handles client-side routing automatically.
5. In Supabase **Authentication → URL Configuration**, add your Vercel URL (`https://your-app.vercel.app`) to **Site URL** and **Redirect URLs** so password resets work online.
