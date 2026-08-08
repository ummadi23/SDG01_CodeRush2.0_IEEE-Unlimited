# Current Status

GramSeva’s active production application is `src/App.tsx`.

## What works now

- Residents cannot use guest mode. They create or verify an account with their details and can log out from Account.
- The local preview shows a generated demo OTP. Production deliberately disables it and requires verified email or a configured SMS provider.
- Reports require an evidence photo and GPS point. Text, voice, photo, gallery, and map remain selectable reporting methods.
- Resident tracking shows the journey from report raised through authority review, Field Officer/department work, proof, confirmation, closure, or escalation.
- Field Officers can assign approved department workers with an ETA. Matching local department work is grouped into a batch without deleting individual reports.
- Department Workers can only view their assigned exact locations, declare ETA, start work, and submit geotagged photo proof.
- Dispatcher and Admin remain protected routes but are hidden from normal role selection.
- Classification safely handles multilingual/code-mixed text with a deterministic fallback; uncertain reports are marked for human review instead of silently routed.
- Residents can appeal a decision, request data export/anonymization, use high-contrast mode, and view public aggregate-only service transparency.
- Provider adapters for Groq, Gemini, Bhashini, SMS, WhatsApp, and audit anchoring are implemented but deliberately remain disabled until server-side secrets are supplied.

## Required Supabase order

1. Run `supabase/GRAMSEVA_ALL_IN_ONE.sql`.
2. Run `supabase/03_PRODUCTION_PILOT_FEATURES.sql`.
3. Create approved staff users in **Authentication → Users**.
4. Run `supabase/02_CREATE_STAFF_LOGINS.sql`.
5. Run `supabase/04_VERIFIED_DEPARTMENT_WORKFLOW.sql`.
6. Create `departmentworker@test.com`, then run `supabase/05_PROVISION_DEPARTMENT_WORKER.sql`.
7. Run `supabase/06_INTELLIGENCE_PRIVACY_GOVERNANCE.sql`.

See `SUPABASE_SETUP.md` for environment variables and Edge Function deployment.
