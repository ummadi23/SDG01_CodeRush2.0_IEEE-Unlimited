// Vite preview is built in production mode, but it is still a local developer
// surface. Never enable this fallback on a deployed hostname.
const isLocalPreview = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
export const DEMO_OTP_ENABLED = Boolean((import.meta.env.DEV || isLocalPreview) && import.meta.env.VITE_ENABLE_DEMO_OTP !== 'false');

export function validateEmail(value: string) {
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

export function validateIndianPhone(value: string) {
  return /^[6-9]\d{9}$/.test(value.replace(/\D/g, ''));
}

export function createDemoOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
