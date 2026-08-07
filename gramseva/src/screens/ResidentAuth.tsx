import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { startResidentVerification } from '@/lib/supabase';
import { DEMO_OTP_ENABLED, createDemoOtp, validateEmail, validateIndianPhone } from '@/lib/verification';
import { useAuth } from '@/hooks/useAuth';
import { useI18nStore } from '@/store/i18nStore';

type Details = { fullName: string; email: string; phone: string; locality: string; consent: boolean };
const empty: Details = { fullName: '', email: '', phone: '', locality: '', consent: false };

export default function ResidentAuth() {
  const navigate = useNavigate(); const { lang } = useI18nStore(); const { demoResidentLogin } = useAuth();
  const [details, setDetails] = useState<Details>(empty); const [step, setStep] = useState<'details' | 'check-email' | 'demo-otp'>('details');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [demoOtp, setDemoOtp] = useState(''); const [enteredOtp, setEnteredOtp] = useState('');
  const change = (key: keyof Details, value: string | boolean) => setDetails((current) => ({ ...current, [key]: value }));
  const valid = details.fullName.trim().length >= 2 && validateEmail(details.email) && validateIndianPhone(details.phone) && details.locality.trim().length >= 2 && details.consent;
  const begin = async () => {
    if (!valid) { setError('Enter your name, a valid email, a valid mobile number, locality, and consent.'); return; }
    setBusy(true); setError('');
    try {
      if (DEMO_OTP_ENABLED) { setDemoOtp(createDemoOtp()); setStep('demo-otp'); return; }
      await startResidentVerification({ email: details.email, fullName: details.fullName, phone: `+91${details.phone}`, locality: details.locality, language: lang });
      setStep('check-email');
    } catch (nextError: any) { setError(nextError?.message || 'We could not start verification. Check the email and try again.'); }
    finally { setBusy(false); }
  };
  const verifyDemo = () => { if (enteredOtp !== demoOtp) { setError('That demo OTP does not match.'); return; } demoResidentLogin({ fullName: details.fullName, phone: `+91${details.phone}`, language: lang }); navigate('/resident-home'); };

  return <main className="min-h-screen bg-gradient-to-b from-cyan-50 to-white"><header className="bg-primary px-4 py-4 text-white"><button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft className="h-5 w-5" />Back</button><h1 className="mt-3 text-xl font-bold">Verified resident access</h1><p className="mt-1 text-sm text-cyan-50">A verified account keeps your reports private and connected.</p></header><div className="mx-auto max-w-md space-y-4 p-4 py-6">
    {step === 'details' && <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserRound className="h-5 w-5 text-teal-700" />Create or verify your account</CardTitle><CardDescription>Guest access is not available. We never show your personal details publicly.</CardDescription></CardHeader><CardContent className="space-y-4"><Field label="Full name"><Input value={details.fullName} onChange={(e) => change('fullName', e.target.value)} autoComplete="name" /></Field><Field label="Email address"><Input type="email" value={details.email} onChange={(e) => change('email', e.target.value)} placeholder="you@example.com" autoComplete="email" /></Field><Field label="Mobile number"><div className="flex gap-2"><span className="grid w-14 place-items-center rounded-md border bg-slate-50 text-sm">+91</span><Input inputMode="numeric" value={details.phone} onChange={(e) => change('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="9876543210" autoComplete="tel" /></div></Field><Field label="Locality or ward"><Input value={details.locality} onChange={(e) => change('locality', e.target.value)} placeholder="Your ward or locality" /></Field><label className="flex gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><input type="checkbox" checked={details.consent} onChange={(e) => change('consent', e.target.checked)} className="mt-1" /><span>I agree to secure account verification and private handling of my complaint information.</span></label>{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}<Button className="w-full" onClick={begin} disabled={!valid || busy}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}{DEMO_OTP_ENABLED ? 'Send demo OTP' : 'Verify email to continue'}</Button><p className="text-center text-xs text-slate-500">Staff? Use an administrator-provisioned account from the role screen.</p></CardContent></Card>}
    {step === 'check-email' && <Card><CardContent className="space-y-4 pt-6 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100"><Mail className="h-6 w-6 text-emerald-700" /></span><h2 className="text-lg font-bold">Check your email</h2><p className="text-sm text-slate-600">We sent a verification link to <strong>{details.email}</strong>. Open it on this device. Incorrect or inaccessible email addresses cannot enter GramSeva.</p><Button variant="outline" className="w-full" onClick={() => setStep('details')}>Change details</Button></CardContent></Card>}
    {step === 'demo-otp' && <Card><CardHeader><CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5 text-teal-700" />Demo phone verification</CardTitle><CardDescription>This preview-only code never exists in a production build.</CardDescription></CardHeader><CardContent className="space-y-4"><p className="rounded-xl bg-amber-50 p-3 text-center text-sm text-amber-950">Demo OTP: <strong className="font-mono tracking-widest">{demoOtp}</strong></p><Input value={enteredOtp} onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="Enter six digit OTP" className="text-center text-lg tracking-[0.3em]" /><Button className="w-full" onClick={verifyDemo} disabled={enteredOtp.length !== 6}><CheckCircle2 className="mr-2 h-4 w-4" />Verify and continue</Button><p className="flex gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />Production verification uses Supabase email or a configured SMS provider.</p></CardContent></Card>}
  </div></main>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block text-sm font-semibold text-slate-700"><span className="mb-1 block">{label}</span>{children}</label>; }
