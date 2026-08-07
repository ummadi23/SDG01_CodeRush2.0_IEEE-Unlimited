# Current Status

GramSeva now uses the active TypeScript application path (`src/App.tsx`) for a complete civic workflow.

## What works in the application

- Residents can choose text, voice, or photo reporting; photo metadata can supply a location.
- The submission experience produces a private tracking receipt after live Supabase configuration.
- Guest tracking requires both a ticket number and private access code; signed-in residents retain their report list.
- Nearby issues are deliberately anonymized to coarse map markers and safe summary fields.
- Officers, dispatchers, and administrators have dedicated live-data screens rather than placeholders.
- Every staff status action requires a reason and is designed to create an audit record through the database transition function.
- Offline submissions are queued locally and replayed one at a time after reconnection.

## Important safety rules

- Never expose raw anonymous complaints through a public table policy.
- Keep complaint media private and serve it only with authorized signed URLs.
- Do not put Twilio, WhatsApp, or Bhashini secrets in `VITE_*` variables.
- AI recommendations are advisory only; human routing and override reasons are required.

## Next operational step

Apply the supplied migration to a configured Supabase project, then exercise the four SDG demo scenarios with real role accounts.
