# GramSeva production setup

## 1. Database and security

In Supabase SQL Editor, run these files in order: `GRAMSEVA_ALL_IN_ONE.sql`, `03_PRODUCTION_PILOT_FEATURES.sql`, `02_CREATE_STAFF_LOGINS.sql`, `04_VERIFIED_DEPARTMENT_WORKFLOW.sql`, and `06_INTELLIGENCE_PRIVACY_GOVERNANCE.sql`.

Create a **private** Storage bucket named `complaint-photos`. Do not create public evidence buckets. Create approved Field Officer, Department Worker, Dispatcher, and Admin accounts in Supabase Authentication, then assign roles with the supplied staff-provisioning SQL. Enable Realtime for `complaints`, `complaint_history`, `work_orders`, and `notification_intents`.

## 2. Authentication and frontend

In Supabase Authentication URL Configuration, add the deployed site URL plus `/auth/verified` and `/reset-password` redirects. Enable email confirmation for residents. Configure phone OTP only after an SMS provider exists. Put only the project URL and anon key in the frontend `.env.local`; never add service-role or provider secrets there.

## 3. Deploy trusted functions

Deploy `complaint-media`, `classify-complaint`, `analyze-photo`, and optionally `bhashini-asr`, `bhashini-tts`, `bhashini-ocr`, `sms-intake`, `whatsapp-webhook`, `whatsapp-notify`, `agent-orchestrator`, and `blockchain-record` with Supabase CLI. Browser voice input works without Bhashini keys. Configure each external provider secret with `supabase secrets set` only if you enable that adapter; secrets include `GROQ_API_KEY`, `GEMINI_API_KEY`, `BHASHINI_API_KEY`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and the chosen SMS provider credentials.

## 4. Optional integrations

Configure the Meta webhook to `https://<project>.supabase.co/functions/v1/whatsapp-webhook`, using the same verification token as the function. Add Bhashini pipeline endpoint/configuration supplied for your account. Use Polygon Amoy only after a secure wallet/RPC and contract have been created; anchor only audit hashes, never personal data. Passive sensing needs a native Capacitor build for background operation; browser use is foreground-only.

## 5. Final launch checks

On a real phone, test verified sign-up, camera/GPS permissions, geotagged worker proof, resident confirmation/reopen, offline retry, staff RLS access, and public-map privacy. Confirm that missing provider secrets show a disabled/fallback state rather than an application error.
