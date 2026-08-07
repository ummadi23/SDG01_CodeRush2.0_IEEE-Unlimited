import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { sendPasswordReset } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, HardHat, Loader2, Lock, Mail, Shield } from 'lucide-react';
import { validateEmail } from '@/lib/verification';

const roleConfig = {
  officer: { icon: Shield, color: 'text-green-600', bgColor: 'bg-green-50', title: 'Field Officer', description: 'Access assigned cases, batches, and SLA actions.' },
  department_worker: { icon: HardHat, color: 'text-orange-700', bgColor: 'bg-orange-50', title: 'Department Worker', description: 'Complete assigned work with ETA and geotagged proof.' },
};

export default function StaffLogin() {
  const navigate = useNavigate(); const { loginWithEmail, loading, error } = useAuth(); const { selectedRole } = useAuthStore();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [resetMessage, setResetMessage] = useState(''); const [resetBusy, setResetBusy] = useState(false);
  const config = roleConfig[(selectedRole || 'officer') as keyof typeof roleConfig] || roleConfig.officer; const Icon = config.icon;
  const handleLogin = async () => { if (!validateEmail(email)) return; const success = await loginWithEmail(email, password, selectedRole || 'officer'); if (success) navigate(selectedRole === 'department_worker' ? '/department-jobs' : '/officer-queue'); };
  const resetPassword = async () => { if (!validateEmail(email)) { setResetMessage('Enter the approved staff email address first.'); return; } setResetBusy(true); setResetMessage(''); try { await sendPasswordReset(email); setResetMessage('If this approved address has an account, a password-reset link was sent.'); } catch { setResetMessage('We could not start password reset. Please contact your administrator.'); } finally { setResetBusy(false); } };
  return <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white"><header className="flex items-center gap-3 bg-primary px-4 py-4 text-white"><button onClick={() => navigate(-1)} className="p-1" aria-label="Go back"><ArrowLeft className="h-6 w-6" /></button><div><h1 className="text-lg font-semibold">Staff sign in</h1><p className="text-xs text-cyan-50">Administrator-provisioned access only</p></div></header><div className="mx-auto mt-6 max-w-md p-4"><div className={`mb-5 rounded-xl p-4 ${config.bgColor}`}><div className="flex items-center gap-3"><span className="rounded-lg bg-white p-2 shadow-sm"><Icon className={`h-6 w-6 ${config.color}`} /></span><div><p className="font-semibold text-slate-900">{config.title}</p><p className="text-sm text-slate-600">{config.description}</p></div></div></div><Card><CardHeader><CardTitle>Use your approved account</CardTitle><CardDescription>Unknown or unapproved email addresses cannot access staff tools.</CardDescription></CardHeader><CardContent><form onSubmit={(event) => { event.preventDefault(); handleLogin(); }} className="space-y-4"><label className="block text-sm font-medium text-slate-700">Work email<div className="relative mt-1"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input type="email" placeholder="officer@city.gov.in" value={email} onChange={(event) => setEmail(event.target.value)} className="pl-10" required /></div></label><label className="block text-sm font-medium text-slate-700">Password<div className="relative mt-1"><Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="pl-10" autoComplete="current-password" required /></div></label>{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800"><AlertCircle className="mr-1 inline h-4 w-4" />{error}</p>}<Button type="submit" className="w-full" disabled={!validateEmail(email) || !password || loading}>{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Sign in securely</Button></form><button type="button" onClick={resetPassword} disabled={resetBusy} className="mt-4 w-full text-sm font-bold text-teal-800">{resetBusy ? 'Sending reset link…' : 'Forgot password?'}</button>{resetMessage && <p role="status" className="mt-3 rounded-lg bg-cyan-50 p-3 text-sm text-cyan-900">{resetMessage}</p>}</CardContent></Card><p className="mt-5 text-center text-xs text-slate-500">Need access? Ask a GramSeva administrator to provision your role and department.</p></div></main>;
}
