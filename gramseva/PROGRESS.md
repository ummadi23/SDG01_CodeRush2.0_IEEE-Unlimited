# GramSeva Progress

**Updated:** 7 August 2026  
**Current release:** Verified multilingual resident-to-department workflow

## Complete in code

- Verified resident onboarding with name, email, mobile, locality, consent, and development-only generated OTP.
- Guest resident access removed from active routes. Production access requires Supabase email verification or configured phone OTP.
- Six-language framework: English, Hindi, Telugu, Marathi, Tamil, and Kannada; language selector and account preference are live.
- Complaint intake supports text, voice, photo, and map input. At least one photo and GPS are mandatory before submission.
- Private resident home and account-only tracker with a full authority-to-repair timeline and resolution reopen evidence.
- Field Officer queue, worker assignment, ETA, automatic local department batches, duplicate linking, SLA visibility, and auditable status actions.
- Department Worker login, exact-location work board, navigation, ETA acceptance, progress updates, and geotagged photo proof.
- Additive Supabase workflow migration with RLS, private media access, audit events, duplicate links, work orders, and Realtime.
- Offline action queue, protected media upload flow, React Query data loading, and public coarse-only map.

## Pending external configuration

- Apply `04_VERIFIED_DEPARTMENT_WORKFLOW.sql` and provision the Department Worker account.
- Configure Supabase Auth email verification and allowed redirect URLs.
- Deploy the protected `complaint-media` Edge Function and configure storage secrets.
- Add real SMS/WhatsApp/multilingual-STT providers only as server-side secrets. The preview uses a demo OTP only while running locally.

## Verified

- `npm.cmd test` — 11 tests passing.
- `npm.cmd run lint` — completes; legacy/demo files have non-blocking warnings.
- `npm.cmd run build` — production build passing.
