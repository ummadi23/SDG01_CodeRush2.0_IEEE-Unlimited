import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { getCurrentUser, getUserProfile } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

/** Handles Supabase magic-link returns before the user reaches any protected page. */
export default function AuthVerified() {
  const navigate = useNavigate(); const { setUser, setProfile } = useAuthStore(); const [message, setMessage] = useState('Confirming your secure sign-in…');
  useEffect(() => {
    let active = true;
    const finish = async () => {
      try {
        const user = await getCurrentUser();
        if (!user) throw new Error('The verification link is missing or expired. Request a new link and open it in the same browser.');
        const profile = await getUserProfile(user.id);
        if (!profile || profile.role !== 'resident') throw new Error('This link is not for a resident account. Use the appropriate staff sign-in.');
        if (!active) return;
        setUser(user); setProfile(profile); setMessage('Verified. Opening your resident dashboard…');
        window.setTimeout(() => navigate('/resident-home', { replace: true }), 450);
      } catch (error: any) { if (active) setMessage(error?.message || 'We could not confirm this link.'); }
    };
    finish(); return () => { active = false; };
  }, [navigate, setProfile, setUser]);
  const failed = message.includes('could not') || message.includes('missing') || message.includes('expired') || message.includes('not for');
  return <main className="grid min-h-screen place-items-center bg-gradient-to-b from-cyan-50 to-white p-5"><section className="max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-teal-100"><CheckCircle2 className="h-6 w-6 text-teal-700" /></span><h1 className="mt-4 text-xl font-bold text-slate-900">Resident verification</h1><p className="mt-2 text-sm text-slate-600">{message}</p>{failed ? <a href="/resident-auth" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-teal-700 px-4 font-semibold text-white">Return to sign in</a> : <Loader2 className="mx-auto mt-5 h-5 w-5 animate-spin text-teal-700" />}</section></main>;
}
