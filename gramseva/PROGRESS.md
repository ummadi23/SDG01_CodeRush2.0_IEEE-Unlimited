# GramSeva Progress

**Updated:** 8 August 2026  
**Current release:** Intelligence, privacy, and governance upgrade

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
- Safe multilingual intelligence fallback with code-mixed language handling, human-review routing, and a provider-ready Groq adapter.
- Governance migration for AI decisions, mandatory-reason overrides, audit hash events, SLA escalation, appeals, data requests, provider logs, and aggregate hotspots.
- Gemini photo-analysis, Bhashini, WhatsApp, and SMS Edge Function adapters that stay safely disabled without secrets.
- High-contrast accessibility control, public transparency dashboard, model card, service blueprint, and passive-sensing safeguards.

## Pending external configuration

- Apply `04_VERIFIED_DEPARTMENT_WORKFLOW.sql`, then `06_INTELLIGENCE_PRIVACY_GOVERNANCE.sql`, and provision approved staff accounts.
- Configure Supabase Auth email verification and allowed redirect URLs.
- Deploy the protected `complaint-media` Edge Function and configure storage secrets.
- Add real SMS/WhatsApp/multilingual-STT providers only as server-side secrets. The preview uses a demo OTP only while running locally.

## Verified

- `npm.cmd test` — 11 tests passing.
- `npm.cmd run lint` — completes; legacy/demo files have non-blocking warnings.
- `npm.cmd run build` — production build passing.
