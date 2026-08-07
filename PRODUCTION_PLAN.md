# GramSeva Production App - Final Specification

## 🎯 Architecture: Single App + Admin Portal

### Main Mobile App (React PWA)
**3 Login Flows:**
1. **Resident** - Optional login (can file anonymously)
2. **Field Officer** - Required login
3. **Dispatcher** - Required login

### Separate Admin Portal (Web)
**1 Login:**
- **Admin/Nodal Officer** - Full system control

---

## 📱 Main App Features (Production-Ready)

### Login Flow
```
App Opens
  ↓
Splash (2s)
  ↓
Language Select (TE/HI/EN)
  ↓
┌─────────────────────────────┐
│  Who are you?              │
│                             │
│  [👤 Resident/Citizen]     │
│  Continue without login     │
│                             │
│  [🔐 Field Officer]         │
│  Staff login required       │
│                             │
│  [🔐 Dispatcher]            │
│  Staff login required       │
│                             │
│  [⚙️ Admin Portal]          │
│  Opens separate web app     │
└─────────────────────────────┘
```

---

## 1️⃣ RESIDENT FLOW (No Login Required)

### Home Screen (Bottom Nav)
```
┌─────────────────────────────────────┐
│ GramSeva                    [🔔][⚙] │
│                                     │
│ [📊 Stats Cards]                    │
│ Total: 45  Pending: 12  Resolved: 33│
│                                     │
│ [Quick Actions - Grid]              │
│ [📝 File] [🔍 Track] [📍 Map] [ℹ️ Help]│
│                                     │
│ Your Complaints                     │
│ [Complaint Card 1] ───→             │
│ [Complaint Card 2] ───→             │
│                                     │
└─────────────────────────────────────┘
[🏠 Home] [➕ File] [🔍 Track] [👤 Profile]
```

### File Complaint (Multi-Channel)

**Channel Selection:**
```
How would you like to report?

[📝 Type It]     [🎤 Voice]
Text input      Record voice

[📷 Photo]      [💬 WhatsApp]
Upload image    Send via bot
```

**Text Input with AI Feedback:**
```
┌─────────────────────────────────────┐
│ Describe the issue                  │
│ ┌─────────────────────────────────┐ │
│ │ Water leaking from main pipe... │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 🤖 AI Analysis (live):              │
│ ✓ Category: Water Supply            │
│ ⚠️ Priority: High                    │
│ 🎯 Route to: Water Board             │
│ 📊 Confidence: 87%                   │
│                                     │
│ [Next: Location]                    │
└─────────────────────────────────────┘
```

**Voice Input (Real):**
```
┌─────────────────────────────────────┐
│ Record your complaint               │
│                                     │
│        ┌─────────────┐              │
│        │     🎤      │              │
│        │             │              │
│        │   00:15     │              │
│        └─────────────┘              │
│                                     │
│ [🔴 Recording...] [⏹ Stop]          │
│                                     │
│ Transcribing...                     │
│ ▓▓▓▓▓▓▓░░░ 70%                      │
│                                     │
│ Text: "पानी की पाइप फट गई है..."    │
│                                     │
│ Language: Hindi                     │
│ Confidence: 92%                     │
└─────────────────────────────────────┘
```

**Photo Upload with EXIF:**
```
┌─────────────────────────────────────┐
│ Upload Photo Evidence               │
│                                     │
│ ┌───────────────────────────────┐   │
│ │                               │   │
│ │    [Photo Preview]            │   │
│ │                               │   │
│ └───────────────────────────────┘   │
│                                     │
│ ✓ Location extracted from photo:    │
│   17.3850° N, 78.4867° E            │
│                                     │
│ ✓ Ward: Madhapur                    │
│                                     │
│ [📷 Take Another] [✓ Confirm]       │
└─────────────────────────────────────┘
```

**Location Selection:**
```
┌─────────────────────────────────────┐
│ Where is the issue?                 │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │      [Interactive Map]          │ │
│ │         📍 Pin here             │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Or type address:                    │
│ [Street address or landmark]        │
│                                     │
│ [📍 Use My Location]                │
│                                     │
│ Privacy: Only ward-level shown      │
│ to operators, not exact address.    │
└─────────────────────────────────────┘
```

**Review & Submit:**
```
┌─────────────────────────────────────┐
│ Review Your Complaint               │
│                                     │
│ Category: Water Supply              │
│ Priority: High (AI suggested)       │
│                                     │
│ Description:                        │
│ "Water leaking from main pipe..."   │
│                                     │
│ Location: Ward 7, Madhapur          │
│ Photo: 1 image attached             │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ ☑ I consent to submit this      │ │
│ │   complaint. My identity will    │ │
│ │   remain anonymous to operators. │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [← Edit] [Submit →]                 │
└─────────────────────────────────────┘
```

**Success + Tracking:**
```
┌─────────────────────────────────────┐
│       ✓ Complaint Filed!            │
│                                     │
│   Your Ticket Number:               │
│   ┌─────────────────────────────┐   │
│   │  GS-2024-1234               │   │
│   │  [📋 Copy]                  │   │
│   └─────────────────────────────┘   │
│                                     │
│ Save this number to track status    │
│                                     │
│ Expected Resolution: 24 hours       │
│                                     │
│ We'll notify you via:               │
│ ☑ WhatsApp                          │
│ ☑ SMS                               │
│                                     │
│ [Track Status] [File Another]       │
└─────────────────────────────────────┘
```

### Track Status (Real-Time)
```
┌─────────────────────────────────────┐
│ Ticket: GS-2024-1234                │
│                                     │
│ ●━━━━━━●━━━━━━●━━━━━━○              │
│ Filed  Assigned Working  Done       │
│ 2h ago  Just now  In 4h  In 24h    │
│                                     │
│ Current Status:                     │
│ ┌─────────────────────────────────┐ │
│ │ 🔧 Officer en route             │ │
│ │ Expected arrival: 30 minutes    │ │
│ │                                 │ │
│ │ Officer: Ramesh K. (Water Dept) │ │
│ │ Contact: Available after visit  │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Timeline:                           │
│ ○ 2h ago - Complaint filed          │
│ ○ 1h ago - AI classified            │
│ ○ 45m ago - Routed to Water Board   │
│ ● Just now - Assigned to Officer    │
│                                     │
│ [📞 Need Help?] [🚩 Escalate]       │
└─────────────────────────────────────┘
```

### Resolution Verification
```
┌─────────────────────────────────────┐
│ Officer Marked as Resolved          │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [Before/After Photos]           │ │
│ │ Officer's Note: "Pipe repaired, │ │
│ │ water supply restored."         │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Was this actually fixed?            │
│                                     │
│ [✓ Yes, Resolved] [✗ No, Still Broken]│
│                                     │
│ If not fixed, upload proof:         │
│ [📷 Take Photo]                     │
└─────────────────────────────────────┘
```

---

## 2️⃣ FIELD OFFICER FLOW (Login Required)

### Login
```
┌─────────────────────────────────────┐
│ Field Officer Login                 │
│                                     │
│ Phone Number:                       │
│ [+91 __________]                    │
│                                     │
│ [Send OTP]                          │
│                                     │
│ Or:                                 │
│ Email: [officer@city.gov.in]        │
│ Password: [••••••••]                │
│                                     │
│ [Login]                             │
│                                     │
│ First time? Contact your supervisor │
└─────────────────────────────────────┘
```

### My Queue
```
┌─────────────────────────────────────┐
│ My Queue               [Filter][⚙️] │
│                                     │
│ [🚨 Critical: 2] [⚠️ High: 5] [📋 All: 12]│
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 🚨 GS-2024-1234  [SLA: 2h left] │ │
│ │ Water pipe burst                │ │
│ │ Ward 7, Madhapur                │ │
│ │ Filed: 4h ago                   │ │
│ │ [📍 Navigate] [👁 View]          │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ ⚠️ GS-2024-1235  [SLA: 8h left] │ │
│ │ Road pothole                    │ │
│ │ Ward 3, Jubilee Hills           │ │
│ │ Filed: 1h ago                   │ │
│ │ [📍 Navigate] [👁 View]          │ │
│ └─────────────────────────────────┘ │
│                                     │
└─────────────────────────────────────┘
[📋 Queue] [🗺️ Map] [📊 Stats] [👤 Me]
```

### Complaint Detail
```
┌─────────────────────────────────────┐
│ ← GS-2024-1234                      │
│                                     │
│ 🚨 Water Pipe Burst                 │
│ Priority: Critical                  │
│ SLA: 2 hours remaining ⚠️           │
│                                     │
│ Description:                        │
│ "Main water pipe burst on road,     │
│ flooding entire street."            │
│                                     │
│ Location:                           │
│ Ward 7, Madhapur (map below)        │
│ [📍 Navigate (Google Maps)]         │
│                                     │
│ Photos (3):                         │
│ [🖼️] [🖼️] [🖼️]                        │
│                                     │
│ AI Confidence: 95%                  │
│ Routed: Auto (Water Board)          │
│                                     │
│ Status Actions:                     │
│ [🚗 En Route] [🔧 Working] [✓ Fixed]│
└─────────────────────────────────────┘
```

### Update Status
```
┌─────────────────────────────────────┐
│ Update Status                       │
│                                     │
│ Current: Assigned                   │
│ New Status:                         │
│ ○ En Route                          │
│ ● Working on Site                   │
│ ○ Resolved                          │
│ ○ Need Escalation                   │
│                                     │
│ Add Note (required):                │
│ ┌─────────────────────────────────┐ │
│ │ Arrived on site. Leak confirmed.│ │
│ │ Shutting water supply to repair.│ │
│ └─────────────────────────────────┘ │
│                                     │
│ Upload Photo (optional):            │
│ [📷 Take Photo]                     │
│                                     │
│ [Cancel] [Save Update]              │
└─────────────────────────────────────┘
```

### Mark as Resolved
```
┌─────────────────────────────────────┐
│ Mark as Resolved                    │
│                                     │
│ Before completing:                  │
│                                     │
│ 1. Upload AFTER photo (required):   │
│    [📷 Photo of Fixed Issue]        │
│                                     │
│ 2. Resolution notes (required):     │
│    ┌───────────────────────────┐    │
│    │ Replaced 6ft pipe section,│    │
│    │ restored water supply. No │    │
│    │ further leaks detected.   │    │
│    └───────────────────────────┘    │
│                                     │
│ 3. Materials used (optional):       │
│    [PVC pipe, cement, clamps]       │
│                                     │
│ Time spent: 2h 15m                  │
│                                     │
│ [Cancel] [Complete Resolution]      │
└─────────────────────────────────────┘
```

---

## 3️⃣ DISPATCHER FLOW (Login Required)

### Triage Queue
```
┌─────────────────────────────────────┐
│ Triage Queue          [Filter][⚙️]  │
│                                     │
│ [🤖 AI Review: 8] [🚨 Breached: 2]  │
│                                     │
│ AI Needs Review:                    │
│ ┌─────────────────────────────────┐ │
│ │ GS-2024-1240  🟡 Confidence: 62% │ │
│ │ "बिजली का तार टूटा है"           │ │
│ │                                 │ │
│ │ AI Suggests:                    │ │
│ │ Category: Electricity           │ │
│ │ Priority: High                  │ │
│ │ Route to: Electricity Board     │ │
│ │                                 │ │
│ │ [✓ Approve] [✏️ Override]        │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ GS-2024-1241  🔴 Confidence: 45% │ │
│ │ Unclear description             │ │
│ │ [Review Manually]               │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
[📥 Queue] [🗺️ Map] [📊 Stats] [👤 Me]
```

### Override AI Classification
```
┌─────────────────────────────────────┐
│ Override AI Classification          │
│                                     │
│ Original Text:                      │
│ "बिजली का तार टूटा है और पानी     │
│ की पाइप भी लीक हो रही है"          │
│                                     │
│ AI Suggestion (62% confidence):     │
│ ✗ Category: Electricity             │
│ ✗ Priority: High                    │
│                                     │
│ Your Classification:                │
│ Category: [Multiple Issues ▼]       │
│ Priority: [Critical ▼]              │
│                                     │
│ Reason for override (required):     │
│ ┌─────────────────────────────────┐ │
│ │ Complaint mentions both         │ │
│ │ electricity AND water issues.   │ │
│ │ Needs coordination between      │ │
│ │ departments.                    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Route to:                           │
│ ☑ Electricity Board                 │
│ ☑ Water Board (Linked)              │
│                                     │
│ [Cancel] [Save & Route]             │
└─────────────────────────────────────┘
```

### Bulk Actions
```
┌─────────────────────────────────────┐
│ Bulk Actions            [✓ 5 selected]│
│                                     │
│ ☑ GS-2024-1250 - Water leak         │
│ ☑ GS-2024-1251 - Water leak         │
│ ☑ GS-2024-1252 - Water pipe         │
│ ☑ GS-2024-1253 - No water           │
│ ☑ GS-2024-1254 - Water supply       │
│                                     │
│ These appear to be duplicates       │
│ (same area, similar time)           │
│                                     │
│ Actions:                            │
│ [🔗 Merge into Cluster]             │
│ [👤 Assign to Same Officer]         │
│ [📍 View on Map]                    │
│                                     │
│ Suggested Master:                   │
│ GS-2024-1250 (highest priority)     │
│                                     │
│ [Cancel] [Merge 5 Complaints]       │
└─────────────────────────────────────┘
```

---

## 🔒 Admin Portal (Separate Web App)

Keep existing redesigned portal with:
- Dashboard (KPIs, charts)
- Department management
- Officer management
- SLA configuration
- Fairness audit
- Full system settings

**Access:** Only via desktop browser at `admin.gramseva.in`

---

## 🚀 Technology Stack (Production)

```typescript
// Frontend
Framework: React 18 + TypeScript + Vite
UI: shadcn/ui + Tailwind CSS 3
Icons: Lucide React
State: Zustand + TanStack Query
Forms: React Hook Form + Zod
Maps: Mapbox GL JS
Charts: Recharts
Offline: Workbox + IndexedDB (Dexie.js)
Mobile: Capacitor (Camera, Geolocation, Push)

// Backend
Database: Supabase (PostgreSQL + Real-time)
Auth: Supabase Auth (OTP + email/password)
Storage: Supabase Storage (photos)
Functions: Supabase Edge Functions

// Integrations
Voice: Web Speech API + Bhashini API
WhatsApp: Twilio WhatsApp Business API
SMS: MSG91
Maps: Mapbox + OSM
```

---

## Next: Implementation?

Should I:
1. **Transform current project** into this mobile-first app?
2. **Create new monorepo** structure?
3. **Start with Supabase setup** (real backend)?
4. **Build voice/camera features** first?

What's your priority?
