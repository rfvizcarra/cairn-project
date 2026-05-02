# Cairn — Supabase Setup

## Steps

1. **Create a new Supabase project** at https://supabase.com

2. **Run the schema migration**
   - Go to: Dashboard → SQL Editor → New Query
   - Paste and run: `migrations/001_initial_schema.sql`

3. **Set up storage**
   - Go to: Dashboard → SQL Editor → New Query
   - Paste and run: `storage_setup.sql`

4. **Collect your credentials** (Dashboard → Settings → API)
   - `Project URL` → used as `SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` key → `SUPABASE_SERVICE_ROLE_KEY` (backend only, never expose)

5. **Enable email auth** (Dashboard → Authentication → Providers → Email)
   - Confirm email: optional for local dev (can disable)

## What was created

| Object | Purpose |
|---|---|
| `assignments` table | Stores assignment metadata per user |
| `tasks` table | Stores AI-generated and manual tasks |
| `user_preferences` table | Per-user digest opt-in/out |
| RLS policies | Each user can only access their own rows |
| `handle_new_user` trigger | Auto-creates a preferences row on signup |
| `set_updated_at` trigger | Keeps `updated_at` current on all tables |
| `assignment-briefs` bucket | Private storage for PDF/docx briefs (10 MB limit) |
| Storage policies | Users can only upload/read/delete their own files |
