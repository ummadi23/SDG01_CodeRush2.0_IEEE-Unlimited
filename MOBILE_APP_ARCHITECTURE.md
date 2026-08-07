# GramSeva Mobile App - Production Architecture

**Vision:** Build 2 separate native-quality mobile apps (PWA) that rival Swiggy/Zomato UX

---

## 📱 Two Separate Apps

### App 1: GramSeva (Resident/Citizen App)
**Like:** Swiggy/Zomato customer app  
**Users:** General public (100M+ potential)  
**No login required** for filing (anonymous option)

**Core Features:**
1. **Multi-channel intake:**
   - Text (multilingual keyboard)
   - Voice (real Web Speech API + Bhashini)
   - Photo with EXIF location extraction
   - **WhatsApp bot** (biggest differentiator)
   - SMS fallback
2. **Real-time tracking** (like food delivery tracking)
3. **Push notifications** via WhatsApp/SMS
4. **Offline-first** (works on 2G)
5. **Community feed** (see nearby complaints)
6. **Verification loop** ("Was this fixed? Yes/No")

### App 2: GramSeva Admin (Staff App)
**Like:** Swiggy delivery partner app / Uber driver app  
**Users:** Officers, dispatchers, admins (10K staff)  
**Login required** (email/password + OTP)

**3 Role Views:**
1. **Field Officer** - My queue, GPS navigation, photo upload
2. **Dispatcher** - Triage queue, AI review, routing
3. **Admin** - Analytics, performance, configuration

---

## 🏗️ Technical Stack (Production-Ready)

### Frontend (PWA - Native Feel)
```typescript
Framework: React 18 + TypeScript + Vite
UI Library: shadcn/ui (not Tailwind alone - component library)
Mobile UX: 
  - Framer Motion (smooth animations)
  - react-spring (physics-based animations)
  - react-use-gesture (swipe gestures)
  - Capacitor (camera, geolocation, push notifications)
Icons: Lucide React + custom SVGs
State: Zustand + TanStack Query (server state)
Forms: React Hook Form + Zod validation
Maps: Mapbox GL JS (better than Leaflet for mobile)
Charts: Recharts + victory-native
Offline: Workbox + IndexedDB (Dexie.js)
```

### Backend (Real Database + Auth)
```typescript
Primary: Supabase (PostgreSQL + real-time + auth + storage)
Alternative: Firebase (if need Google Cloud STT)

Database Schema:
  - complaints (main table)
  - users (residents + officers)
  - departments
  - audit_log (every action tracked)
  - ai_classifications (confidence scores)
  - notifications (SMS/WhatsApp/Push queue)
  - media (photos/audio, Supabase Storage)
  - verification_feedback (resident confirms resolution)
```

### Real Integrations

**Authentication:**
- Supabase Auth (OTP for residents, email/password for staff)
- Phone number verification via SMS (MSG91/Twilio)
- Role-based access control (RBAC)

**Voice Input:**
- **Primary:** Web Speech API (Chrome/Edge, works offline)
- **Fallback:** Bhashini API (Indian languages, cloud-based)
- **Quality:** Google Cloud Speech-to-Text (if budget allows)

**WhatsApp Bot (Game Changer):**
- **Provider:** Twilio WhatsApp Business API or Gupshup
- **Flow:**
  1. User sends "Hi" to +91-XXXXX (GramSeva bot number)
  2. Bot replies with category buttons (Water/Roads/Sewage...)
  3. User sends voice note + photo
  4. Bot transcribes voice, extracts location from photo
  5. Bot creates complaint, returns ticket #
  6. Status updates sent as WhatsApp messages
- **Why this wins:** 500M+ Indians use WhatsApp, zero app install needed

**SMS Notifications:**
- MSG91 or Twilio SMS
- Templates for each status change
- Low-cost delivery (₹0.10/SMS)

**Maps & Location:**
- Mapbox GL JS (mobile-optimized, offline tiles)
- Reverse geocoding (coordinates → address)
- GPS accuracy indicators
- Ward boundary overlays from OSM

**AI Classification:**
- Keep existing engine (keyword-based, works offline)
- Add: Google Cloud Natural Language API (sentiment, entity extraction)
- Add: Profanity filter for Indian languages
- Add: PII detection (Aadhaar/PAN regex)

**Real-time Updates:**
- Supabase Realtime (WebSocket subscriptions)
- When officer updates status → resident app updates live
- When complaint filed → dispatcher dashboard updates live

---

## 🎨 UI/UX Design System (Best Practices)

### Design Inspiration
**Study these apps:**
1. **Swiggy** - Bottom nav, smooth animations, status tracking
2. **Zomato** - Order status timeline, push notifications
3. **Uber** - Real-time map tracking, ETA countdown
4. **WhatsApp** - Chat bubbles, voice recording, media upload
5. **Google Maps** - Location search, save places, offline maps
6. **IRCTC** - Government app done right (no bloat)

### Component Library
Use **shadcn/ui** (not raw Tailwind):
- Pre-built accessible components
- Copy-paste, not npm install (full control)
- Radix UI primitives (best accessibility)
- Beautiful default styling

**Key Components:**
- Bottom sheets (for filters, actions)
- Action sheets (native iOS/Android feel)
- Toast notifications (not alerts)
- Skeleton loaders (perceived performance)
- Pull-to-refresh
- Infinite scroll
- Swipeable cards
- Floating action button (FAB)

### Mobile-First Patterns

**Bottom Navigation (not header nav):**
```
Resident App:
[Home] [File] [Track] [Community] [Profile]

Officer App:
[Queue] [Map] [Camera] [Stats] [Settings]
```

**Gestures:**
- Swipe right: Go back
- Swipe down: Refresh
- Long press: Quick actions
- Pull up: More details (bottom sheet)

**Thumb-Friendly:**
- All CTAs in bottom 1/3 of screen
- 48px minimum touch targets
- FAB in bottom-right for primary action

**Status Updates (Like Food Delivery):**
```
┌─────────────────────────────────┐
│ ●━━━━━━━━●━━━━━━━━○━━━━━━━━○   │
│ Filed    Assigned  Progress  Done│
│ 2m ago   Expected: 4h            │
└─────────────────────────────────┘
```

**Real-time Typing Feedback:**
As user types description, show:
```
🤖 AI is analyzing...
✓ Detected: Water Supply Issue
⚠ Urgency: High
🎯 Will route to: Water Board
📊 Confidence: 87%
```

---

## 📁 New Project Structure

```
gramseva-mobile/
├── apps/
│   ├── resident/           # Public-facing app
│   │   ├── src/
│   │   │   ├── screens/
│   │   │   │   ├── Onboarding/
│   │   │   │   ├── Home/
│   │   │   │   ├── FileComplaint/
│   │   │   │   │   ├── TextInput.tsx
│   │   │   │   │   ├── VoiceInput.tsx
│   │   │   │   │   ├── PhotoUpload.tsx
│   │   │   │   │   └── ReviewSubmit.tsx
│   │   │   │   ├── TrackStatus/
│   │   │   │   ├── Community/
│   │   │   │   └── Profile/
│   │   │   ├── components/
│   │   │   │   ├── ui/          # shadcn/ui components
│   │   │   │   ├── StatusTimeline.tsx
│   │   │   │   ├── ComplaintCard.tsx
│   │   │   │   └── VoiceRecorder.tsx
│   │   │   ├── lib/
│   │   │   │   ├── supabase.ts
│   │   │   │   ├── speech.ts    # Web Speech API
│   │   │   │   ├── camera.ts    # Capacitor Camera
│   │   │   │   └── offline.ts   # IndexedDB queue
│   │   │   └── hooks/
│   │   │       ├── useVoiceInput.ts
│   │   │       ├── useCamera.ts
│   │   │       └── useRealtime.ts
│   │   └── capacitor.config.ts
│   │
│   └── admin/              # Staff-only app
│       ├── src/
│       │   ├── screens/
│       │   │   ├── Login/
│       │   │   ├── Officer/
│       │   │   │   ├── Queue.tsx
│       │   │   │   ├── ComplaintDetail.tsx
│       │   │   │   └── Navigation.tsx
│       │   │   ├── Dispatcher/
│       │   │   │   ├── TriageQueue.tsx
│       │   │   │   ├── AIReview.tsx
│       │   │   │   └── BulkActions.tsx
│       │   │   └── Admin/
│       │   │       ├── Dashboard.tsx
│       │   │       ├── Analytics.tsx
│       │   │       └── Settings.tsx
│       │   └── components/
│       └── capacitor.config.ts
│
├── packages/
│   ├── shared/             # Shared code
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Common utilities
│   │   ├── ai-engine/      # Classification logic
│   │   └── constants/      # Shared constants
│   │
│   └── ui/                 # Shared UI components
│       ├── shadcn/         # shadcn/ui components
│       └── icons/          # Custom icons
│
├── supabase/
│   ├── migrations/         # Database schema
│   ├── functions/          # Edge functions
│   │   ├── ai-classify/    # AI classification
│   │   ├── send-sms/       # SMS notifications
│   │   └── whatsapp-webhook/
│   └── config.toml
│
└── whatsapp-bot/
    ├── src/
    │   ├── bot.ts          # WhatsApp bot logic
    │   ├── handlers/       # Message handlers
    │   └── transcribe.ts   # Voice transcription
    └── deploy.yml
```

---

## 🚀 Implementation Roadmap

### Phase 1: Foundation (Week 1-2)
- [ ] Set up monorepo (Turborepo or Nx)
- [ ] Initialize Supabase project
- [ ] Database schema design
- [ ] Authentication flow (OTP + email/password)
- [ ] shadcn/ui setup in both apps
- [ ] Bottom navigation skeleton

### Phase 2: Resident App Core (Week 3-4)
- [ ] Onboarding flow (language select, permissions)
- [ ] Home screen with real-time stats
- [ ] File complaint flow:
  - [ ] Text input with AI feedback (live)
  - [ ] Voice input (Web Speech API)
  - [ ] Photo upload with EXIF extraction
  - [ ] Location picker (Mapbox)
  - [ ] Review & submit
- [ ] Track status (timeline view)
- [ ] Push notifications setup (Capacitor)

### Phase 3: WhatsApp Bot (Week 5)
- [ ] Twilio WhatsApp Business API setup
- [ ] Bot message flow design
- [ ] Voice transcription (Bhashini API)
- [ ] Photo processing
- [ ] Complaint creation from WhatsApp
- [ ] Status update notifications

### Phase 4: Admin App - Officer (Week 6-7)
- [ ] Login flow
- [ ] My queue screen
- [ ] Complaint detail with all info
- [ ] Status update with photo upload
- [ ] GPS navigation integration
- [ ] Offline queue sync

### Phase 5: Admin App - Dispatcher (Week 8)
- [ ] Triage queue with AI confidence
- [ ] Approve/override routing
- [ ] Bulk actions
- [ ] Duplicate cluster view
- [ ] Real-time map with pins

### Phase 6: Admin App - Admin Dashboard (Week 9-10)
- [ ] KPI cards
- [ ] Department comparison
- [ ] Officer performance
- [ ] Fairness audit dashboard
- [ ] Configuration screens

### Phase 7: Advanced Features (Week 11-12)
- [ ] Community feed
- [ ] Resolution verification loop
- [ ] Inter-department coordination
- [ ] Low-bandwidth mode
- [ ] Accessibility features
- [ ] Evaluation harness

### Phase 8: Polish & Launch (Week 13-14)
- [ ] Performance optimization
- [ ] Lighthouse score >90
- [ ] Security audit
- [ ] Load testing
- [ ] App store submission
- [ ] Marketing site

---

## 🎯 Key Differentiators (vs CPGRAMS/Swachhata)

| Feature | CPGRAMS | Swachhata | GramSeva Mobile |
|---------|---------|-----------|-----------------|
| **WhatsApp Filing** | ❌ | ❌ | ✅ Zero install needed |
| **Voice Input** | ❌ | ❌ | ✅ Real STT (Bhashini) |
| **Offline Filing** | ❌ | ⚠️ Native only | ✅ PWA + queue |
| **Resolution Verification** | ❌ | ❌ | ✅ Resident confirms fix |
| **Real-time Updates** | ❌ Refresh needed | ⚠️ Slow | ✅ WebSocket live |
| **Inter-dept Coordination** | ❌ | ❌ | ✅ Linked tickets |
| **AI Transparency** | ❌ Black box | ❌ | ✅ Shows confidence |
| **Separate Staff App** | ❌ Same portal | ❌ | ✅ Mobile-optimized |
| **2G Mode** | ❌ | ❌ | ✅ Strips images/CSS |
| **Community Feed** | ❌ | ❌ | ✅ See nearby issues |

---

## 💰 Cost Estimate (Monthly)

**Free Tier (0-10K users):**
- Supabase: Free (500MB DB, 1GB storage)
- Vercel: Free (hobby plan)
- Web Speech API: Free (browser-based)
- Total: ₹0/month

**Production (100K users):**
- Supabase Pro: $25/month
- MSG91 SMS: ₹10K/month (100K SMS @ ₹0.10)
- Twilio WhatsApp: $5/month + $0.005/msg = $505/month
- Bhashini API: Free (govt initiative)
- Mapbox: Free (50K map loads)
- Google Cloud STT: $0.006/15sec = $100/month (if used)
- **Total: ~$650/month (₹54,000)**

**Scale (1M users):**
- Supabase Scale: $599/month
- SMS: ₹1L/month
- WhatsApp: $5005/month
- STT: $500/month
- **Total: ~$6100/month (₹5L)**

---

## 📱 Next Steps

Would you like me to:

1. **Set up new project structure** with:
   - Turborepo monorepo
   - Supabase backend
   - shadcn/ui design system
   - Both apps (resident + admin)

2. **Build the mobile-first UI** with:
   - Bottom navigation
   - Swipe gestures
   - Real voice input
   - Camera integration

3. **Integrate WhatsApp bot** (game changer!)

4. **Add real authentication** (Supabase Auth)

5. **Build real-time features** (WebSocket)

This will be a **professional production app**, not a prototype. Let me know which part to start with!
