# GramSeva Progress

**Updated:** 7 August 2026  
**Current focus:** Privacy-first civic reporting platform

## Implemented

- Supabase authentication and role routing for residents, officers, dispatchers, and administrators.
- Responsive civic design system, bottom navigation, accessibility settings, multilingual voice/photo/text intake, and EXIF GPS capture.
- Secure resident reporting flow with photo evidence, private tracking receipt, private access code, SLA target, and offline queueing.
- Secure tracking screen and resident timeline with resolution verification/reopen flow.
- Privacy-safe nearby issues view: coarse locations only; no reporter identity, address, media, or raw complaint content.
- Officer SLA queue and field-work update surface; dispatcher triage with AI confidence, duplicate indicator, department routing, and required audit reason.
- Administrator operations view for aggregated hotspots, SLA risk, department performance, overrides, and duplicate clusters.
- Additive Supabase migration for secure guest tracking, private media, public-map RPC, follows, and auditable status transitions.
- Unit coverage for workflow transitions, tracking-code validation, SLA state, location coarsening, and public issue serialization.

## Deployment prerequisites

1. Apply `supabase-schema.sql`, then both files in `supabase/migrations/` to the target Supabase project.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a private `.env.local` file.
3. Enable Realtime for the complaint and history tables; configure private `complaint-photos` storage.
4. Keep SMS, WhatsApp, and Bhashini credentials server-side only. Their UI has safe fallbacks until server integration is configured.

## Verification

- `npm.cmd test` — 5 tests passing.
- `npm.cmd run lint` — completes with existing project warnings only.
- `npm.cmd run build` — production build passing.
