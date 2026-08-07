import { useEffect, useState } from 'react';
import { CloudOff } from 'lucide-react';

export default function ConnectionBanner() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => { const on = () => setOnline(true); const off = () => setOnline(false); window.addEventListener('online', on); window.addEventListener('offline', off); return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); }; }, []);
  if (online) return null;
  return <div role="status" aria-live="polite" className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-sm font-semibold text-white"><CloudOff className="h-4 w-4" />Offline — new work stays on this device until your connection returns.</div>;
}
