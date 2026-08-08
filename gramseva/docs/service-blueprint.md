# GramSeva service blueprint

1. A verified resident files a photo-and-GPS report using text, voice, camera, gallery, map, or OCR-assisted input.
2. The server records a private complaint, immutable local audit hash, notification intent, and AI suggestion. Ambiguous reports go to human review.
3. A Field Officer reviews routing, duplicates, and SLA risk, then assigns an approved Department Worker or batch. Every override records a reason.
4. The worker accepts with ETA, starts work, and submits timestamped/geotagged before/after proof.
5. The Field Officer verifies proof. The resident confirms or disputes the repair; disputes reopen the work.
6. SLA breaches escalate automatically. Authorized staff see exact work information; public maps/analytics use only coarsened aggregates.
7. Optional WhatsApp, SMS, Bhashini, Gemini, Groq, and Polygon adapters operate only through Supabase Edge Functions with server-side secrets.
