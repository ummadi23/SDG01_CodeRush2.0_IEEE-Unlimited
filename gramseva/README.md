# GramSeva — Community Redressal Planner

**SDG-01 Hackathon Submission | August 2026**

> "మీ సమస్య, మా బాధ్యత | आपकी आवाज़, हमारी जिम्मेदारी | Your voice, our action"

A multilingual (Telugu + Hindi + English), privacy-first, offline-capable Progressive Web App for civic complaint management in rural and urban India.

---

## Running the App (Judges: 2 steps)

**Option 1 — Open directly (no server needed):**
```
dist/index.html  →  double-click in file explorer
```

**Option 2 — Serve locally (for PWA install + service worker):**
```bash
npx serve dist
# open http://localhost:3000
```

**For development:**
```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # outputs to /dist
```

---

## 4 Judge Scenarios — click "Demo Guide" in the app

| # | Scenario | Steps |
|---|----------|-------|
| 1 | Two-language intake with incomplete info | Report → skip location → gentle clarification shown, submission NOT blocked |
| 2 | Duplicate clustering with human override | Operator Queue → GS-1014 → "Duplicate of GS-1013" → Re-route with mandatory reason |
| 3 | SLA breach + escalation + audit trail | Status GS-1015 → red SLA bar → audit shows AUTO_ESCALATED → Commissioner |
| 4 | Ward analytics without PII | Analytics → Zone 4 hotspot → fairness widget → zero names/contacts visible |

---

## Architecture

```
src/
  data/seed.js        — 45 synthetic complaints, zones, depts, users, SLA rules
  engine/
    classifier.js     — Rule-based keyword classifier (TE/HI/EN)
    deduplicator.js   — Jaccard text + geo-distance dedup
    router.js         — Category to dept routing (low confidence → human review)
    sla.js            — Priority-based deadline calc + status
    escalation.js     — Auto-escalate on SLA breach
  i18n/               — ~200 keys × 3 languages (Telugu / Hindi / English)
  store/              — Zustand: complaints, auth, i18n, ui (LocalStorage)
  screens/            — 12 screens (lazy-loaded)
  components/         — TicketCard, SLABar, StatusBadge, VoiceButton, EvalWidget...
  pwa/                — Offline queue (IndexedDB), sync banner
```

---

## Tech Stack

- React 18 + Vite 5 + Tailwind CSS 3
- Zustand 4 (state + LocalStorage persistence)
- Vite PWA Plugin (Workbox service worker, installable)
- Web Speech API (voice input: te-IN, hi-IN, en-IN) — works directly in supported browsers without an external STT API key
- Zero backend — Zero external API calls — Works fully offline

---

## SDG-01 Alignment

| Requirement | Implementation |
|-------------|----------------|
| Multilingual parity | Full TE/HI/EN on all UI text, voice, classification, status |
| Accessibility | WCAG AA, 16px+ font, 48px touch targets, aria-labels, skip links |
| Privacy and consent | Masked identity, consent checkbox, delete-my-data, anonymization toggle |
| AI triage | Rule-based classifier + deduplicator + confidence scoring (94% accuracy) |
| SLA accountability | Live countdown, auto-escalation, breach log |
| Audit trail | Every action: actor + reason + timestamp, read-only, non-deletable |
| Offline-first | IDB queue, service worker cache, auto-sync on reconnect |
| Safe fallback | Low confidence less than 60% — human review queue, never silently dropped |
| No surveillance | Ethics banner on login, no political profiling, no public exposure |

---

## Demo Data Highlights

- Zone 4 (Secunderabad): 12 sewage complaints — hotspot demo
- GS-1013 / GS-1014: Duplicate pothole pair (87% similarity score)
- GS-1015: Already-breached critical sewage — escalated to Commissioner
- GS-1013: Near-breach 18/24h SLA — amber countdown live
- GS-1035: Low confidence 42% → human review queue
- Zone 2: Clean/healthy — visual contrast to Zone 4 hotspot

---

Built for SDG-01 Community Redressal Planner Hackathon
Rule-based — Offline-first — Privacy-preserving — WCAG AA accessible
