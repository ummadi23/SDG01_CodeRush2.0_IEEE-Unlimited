# Supabase Backend Setup Guide

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with GitHub
4. Click "New Project"
5. Fill in:
   - **Name:** GramSeva Production
   - **Database Password:** (generate strong password, save it!)
   - **Region:** ap-south-1 (Mumbai, India - closest to users)
   - **Pricing Plan:** Free (upgrade later for production)
6. Click "Create new project" (takes 2-3 minutes)

---

## Step 2: Run database migrations

1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click "New query"
3. Run the following files one at a time, in this order: `supabase/GRAMSEVA_ALL_IN_ONE.sql`, `supabase/03_PRODUCTION_PILOT_FEATURES.sql`, `supabase/02_CREATE_STAFF_LOGINS.sql`, `supabase/04_VERIFIED_DEPARTMENT_WORKFLOW.sql`, then `supabase/06_INTELLIGENCE_PRIVACY_GOVERNANCE.sql`.
4. Click "Run" after each file and verify it succeeds before continuing.

---

## Step 3: Configure Storage Buckets

1. Go to **Storage** (left sidebar)
2. Click "New bucket"
3. Create bucket:
   - **Name:** `complaint-photos`
   - **Public bucket:** No — complaint evidence must remain private
   - Click "Create bucket"
4. Repeat for:
   - `complaint-audio` (public)
   - `profile-photos` (public)
   - `resolution-photos` (public)

### Set Storage Policies

For each bucket, click ⚙️ → Policies:

**Read Policy:**
```sql
-- Name: Authorized private read access
-- Policy: SELECT
CREATE POLICY "Authorized private read access" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'complaint-photos' AND public.can_access_complaint_media(((storage.foldername(name))[1])::uuid));
```

**Insert Policy:**
```sql
-- Name: Authenticated users can upload
-- Policy: INSERT
CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'complaint-photos');
```

**Update/Delete Policy:**
```sql
-- Name: Users can update own files
-- Policy: UPDATE, DELETE
CREATE POLICY "Users can update own files" ON storage.objects
FOR UPDATE TO authenticated
USING (owner = auth.uid());
```

Repeat for all 4 buckets.

---

## Step 4: Configure Authentication

1. Go to **Authentication** → **Settings** (left sidebar)
2. Click **Phone Auth**
   - Toggle ON
   - Provider: Twilio (or default)
   - For testing: Enable "Skip phone number verification" (dev only!)

3. Click **Email Auth**
   - Toggle ON (for staff login)
   - Confirm email: Disabled (for testing, enable in production)

4. Go to **URL Configuration**
   - Site URL: `http://localhost:5173` (dev) or your production URL
   - Redirect URLs: Add your domains

---

## Step 5: Get API Keys

1. Go to **Project Settings** → **API** (left sidebar)
2. Copy these values:

```
Project URL: https://xxxxx.supabase.co
anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (keep secret!)
```

3. In your project, create `.env.local`:

```bash
# Copy from .env.example
cp .env.example .env.local
```

4. Edit `.env.local` and paste your keys:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Step 6: Enable Realtime

1. Go to **Database** → **Replication** (left sidebar)
2. Find tables:
   - `complaints`
   - `complaint_history`
   - `notifications`
3. For each table, toggle "Realtime" to ON

---

## Step 7: Create Test Data (Optional)

Run this in SQL Editor to create test users:

```sql
-- Create test officer account
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  role,
  aud
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'officer@test.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  '{"role": "officer"}'::jsonb,
  'authenticated',
  'authenticated'
);

-- Create profile for officer
INSERT INTO public.profiles (
  id,
  role,
  full_name,
  phone,
  language,
  department_id
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'officer',
  'Test Officer',
  '+911234567890',
  'en',
  (SELECT id FROM departments WHERE name = 'Water Supply' LIMIT 1)
);

-- Create test dispatcher account
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  role,
  aud
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'dispatcher@test.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  '{"role": "dispatcher"}'::jsonb,
  'authenticated',
  'authenticated'
);

-- Create profile for dispatcher
INSERT INTO public.profiles (
  id,
  role,
  full_name,
  phone,
  language
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'dispatcher',
  'Test Dispatcher',
  '+911234567891',
  'en'
);
```

**Test Credentials:**
- Officer: `officer@test.com` / `password123`
- Dispatcher: `dispatcher@test.com` / `password123`

---

## Step 8: Test Connection

In your app, run:

```bash
npm run dev
```

Open browser console and type:

```javascript
import { supabase } from './src/lib/supabase';

// Test connection
const { data, error } = await supabase.from('departments').select('*');
console.log(data, error);
```

You should see the list of departments!

---

## Production Checklist

Before going live:

- [ ] Change database password (something strong!)
- [ ] Enable email confirmation for staff
- [ ] Disable "Skip phone verification"
- [ ] Set up proper SMTP (for email notifications)
- [ ] Configure Twilio for SMS/WhatsApp
- [ ] Add your production domain to redirect URLs
- [ ] Enable RLS (Row Level Security) - already done in schema
- [ ] Set up database backups (Supabase does this automatically)
- [ ] Upgrade to Pro plan for:
  - Unlimited API requests
  - Better performance
  - Priority support
  - Custom domains

---

## Troubleshooting

**"Invalid API key" error:**
- Check `.env.local` has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart dev server after changing `.env.local`

**"Row Level Security policy violation":**
- Make sure RLS policies are created (Step 2 schema includes them)
- Check user is authenticated before accessing protected tables

**"Storage bucket not found":**
- Create storage buckets (Step 3)
- Make sure bucket names match exactly

**Realtime not working:**
- Enable Realtime for tables (Step 6)
- Check browser console for WebSocket errors
- Make sure `ALTER PUBLICATION` commands ran successfully

---

## Next: Integrate with App

Once Supabase is set up, the app will:

1. ✅ Authenticate users (OTP for residents, email for staff)
2. ✅ Store complaints in PostgreSQL (not localStorage)
3. ✅ Upload photos to Supabase Storage
4. ✅ Real-time updates via WebSocket
5. ✅ Generate ticket numbers automatically
6. ✅ Track SLA deadlines
7. ✅ Log all actions to audit trail

The `src/lib/supabase.ts` file has all helper functions ready to use!
# Verified resident workflow update

For the current verified resident flow, add these URLs in **Authentication → URL Configuration**:

- Site URL: `http://127.0.0.1:5175`
- Redirect URL: `http://127.0.0.1:5175/auth/verified`

For deployment, replace the local URL with your deployed HTTPS domain and add
`https://your-domain/auth/verified`. Email links now always land on the
verification screen first and then open the Resident dashboard.
