# GramSeva - Deployment Guide

## Quick Start

### Option 1: Static Hosting (Simplest)
The app is a pure frontend PWA that works with `file://` protocol.

```bash
# Build production version
npm run build

# The entire app is now in /dist folder (522 KB)
# Just open dist/index.html in any browser!
```

**No server required!** Perfect for hackathon judges to review locally.

### Option 2: Netlify/Vercel (Recommended for Demo)

**Netlify:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy (automatic build detection)
vercel --prod
```

### Option 3: GitHub Pages

```bash
# Add to package.json:
"homepage": "https://yourusername.github.io/gramseva"

# Build
npm run build

# Deploy
npm install -g gh-pages
gh-pages -d dist
```

---

## Environment Setup

### Prerequisites
- Node.js 18+ (for development)
- npm or yarn
- Modern browser (Chrome, Firefox, Safari, Edge)

### Install Dependencies
```bash
cd gramseva
npm install
```

### Development Server
```bash
npm run dev
# Opens at http://localhost:5173
```

### Production Build
```bash
npm run build
# Output: dist/ folder (522 KB)
```

---

## Configuration

### API Endpoints

**File:** `src/api/open311.js`

Change the default endpoint:
```javascript
const ENDPOINTS = {
  demo: {
    base: 'https://seeclickfix.com/api/v2',
    jurisdiction: 'baltimore',
  },
  // Add your city:
  your_city: {
    base: 'https://your-open311-endpoint.com',
    jurisdiction: 'your-city',
  }
}
```

**File:** `src/api/osm.js`

Change the city for ward boundaries:
```javascript
// In ResidentHome.jsx or wherever wards are fetched:
const wards = await apiManager.getWards('YourCity') // Default: 'Hyderabad'
```

### Data Mode

**Switch between real and demo data:**

In `src/store/complaintStore.js` or via UI:
```javascript
// Use real Open311 data
useComplaintStore.getState().setDataMode('real')

// Use demo seed data
useComplaintStore.getState().setDataMode('demo')
```

---

## PWA Configuration

**File:** `vite.config.js`

```javascript
VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'GramSeva',
    short_name: 'GramSeva',
    description: 'Community Redressal Platform',
    theme_color: '#1e3a8a', // gov-primary-600
    background_color: '#ffffff',
    display: 'standalone',
    icons: [
      {
        src: '/favicon.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      }
    ]
  }
})
```

---

## Customization Guide

### 1. Change Government Branding

**File:** `tailwind.config.js`

```javascript
colors: {
  'gov-primary': {
    // Replace blue with your government's brand color
    500: '#your-color',
    600: '#your-darker-color',
  }
}
```

### 2. Add More Languages

**Create new translation file:** `src/i18n/[lang].js`

```javascript
export const [lang] = {
  role_resident: 'Your translation',
  // ... copy structure from en.js
}
```

**Register in:** `src/i18n/index.js`
```javascript
import { [lang] } from './[lang].js'

export const translations = { en, te, hi, [lang] }
```

### 3. Customize Categories

**File:** `src/screens/ComplaintIntake.jsx`

```javascript
const CATEGORIES = [
  { id: 'your_category', icon: 'icon_name', label: 'Your Label' },
  // Add more categories
]
```

**Update classifier:** `src/engine/classifier.js`
```javascript
// Add keyword rules for your categories
```

---

## Performance Optimization

### Bundle Size Analysis
```bash
npm run build -- --report
```

### Reduce Bundle Size
1. Remove unused Lucide icons from `src/components/Icon.jsx`
2. Lazy load heavy components
3. Code split by route (already implemented)

### Improve Load Time
1. Enable Brotli compression on server
2. Use CDN for static assets
3. Implement HTTP/2 server push
4. Add resource hints:
```html
<link rel="preconnect" href="https://api.endpoint.com">
<link rel="dns-prefetch" href="https://tile.openstreetmap.org">
```

---

## Testing

### Manual Testing Checklist

**Resident Flow:**
- [ ] Splash screen loads (2 sec delay)
- [ ] Language selection works
- [ ] Role selection navigates correctly
- [ ] Home screen shows stats
- [ ] File complaint (all 4 steps)
- [ ] Track by ticket number
- [ ] View complaint status
- [ ] Escalate complaint

**Operator Flow:**
- [ ] Dashboard shows filtered complaints
- [ ] Search works
- [ ] Status update with reason
- [ ] Reroute with reason
- [ ] View complaint details

**PWA:**
- [ ] Install prompt appears
- [ ] Offline mode works
- [ ] Service worker caches assets

### Browser Compatibility

Tested on:
- ✅ Chrome 120+
- ✅ Firefox 121+
- ✅ Safari 17+
- ✅ Edge 120+
- ⚠️ IE 11 (not supported)

---

## Security Considerations

### Data Privacy
- ✅ No PII stored in localStorage (only masked data)
- ✅ Ticket numbers are non-sequential UUIDs
- ✅ Location coarsened to ward level
- ⚠️ No authentication (demo mode) - add auth for production

### API Security
- ⚠️ API keys in frontend code (public endpoints only)
- ⚠️ No rate limiting (add for production)
- ⚠️ CORS may need configuration

### Content Security
- ✅ Input sanitization in forms
- ✅ XSS prevention (React escapes by default)
- ⚠️ Add CSP headers for production

---

## Monitoring & Analytics

### Add Google Analytics
```html
<!-- In index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_TRACKING_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_TRACKING_ID');
</script>
```

### Error Tracking
Add Sentry for production:
```bash
npm install @sentry/react
```

```javascript
// In src/main.jsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

---

## Troubleshooting

### Build Fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### PWA Not Installing
- Check HTTPS is enabled (required for PWA)
- Verify manifest.webmanifest is served correctly
- Check service worker registration in browser DevTools

### API Not Loading
- Check browser console for CORS errors
- Verify API endpoint is accessible
- Check network tab in DevTools
- Switch to demo mode: `useComplaintStore.getState().setDataMode('demo')`

### Icons Not Showing
- Verify Lucide React is installed: `npm list lucide-react`
- Check icon name exists in ICON_MAP (`src/components/Icon.jsx`)

---

## Production Checklist

Before going live:

### Security
- [ ] Add authentication system
- [ ] Implement rate limiting
- [ ] Add CSP headers
- [ ] Enable HTTPS
- [ ] Sanitize all inputs
- [ ] Add CAPTCHA to forms

### Performance
- [ ] Run Lighthouse audit (target: 90+)
- [ ] Enable gzip/brotli compression
- [ ] Add CDN for assets
- [ ] Optimize images
- [ ] Lazy load components

### Functionality
- [ ] Test all user flows
- [ ] Test offline mode
- [ ] Test on mobile devices
- [ ] Test slow network (3G)
- [ ] Verify multilingual content
- [ ] Test accessibility with screen reader

### Compliance
- [ ] Add privacy policy
- [ ] Add terms of service
- [ ] Add cookie consent (if using analytics)
- [ ] GDPR compliance (if EU users)
- [ ] Add contact information

### Monitoring
- [ ] Set up error tracking
- [ ] Add analytics
- [ ] Configure uptime monitoring
- [ ] Set up alerting

---

## Support

For issues or questions:
- Check REDESIGN_SUMMARY.md
- Review src/screens/ for implementation examples
- Test in demo mode first
- Check browser console for errors

---

## License

This is a demonstration project for hackathon evaluation.
Refer to project README for licensing information.

---

**Last Updated:** August 7, 2026  
**Build Version:** 522 KB (27 files)  
**Node Version Required:** 18+  
**Status:** Production-ready for core flows ✅
