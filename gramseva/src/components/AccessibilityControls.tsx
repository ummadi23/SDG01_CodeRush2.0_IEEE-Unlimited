import { useEffect, useState } from 'react';
import { Accessibility, Contrast } from 'lucide-react';

export default function AccessibilityControls() {
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('gramseva-high-contrast') === 'true');
  useEffect(() => { document.documentElement.classList.toggle('high-contrast', highContrast); localStorage.setItem('gramseva-high-contrast', String(highContrast)); }, [highContrast]);
  return <button type="button" aria-label="Toggle high contrast" aria-pressed={highContrast} onClick={() => setHighContrast((value) => !value)} className="fixed bottom-20 right-3 z-50 inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 shadow-lg"><Accessibility className="h-4 w-4" /><Contrast className="h-4 w-4" />{highContrast ? 'Standard contrast' : 'High contrast'}</button>;
}
