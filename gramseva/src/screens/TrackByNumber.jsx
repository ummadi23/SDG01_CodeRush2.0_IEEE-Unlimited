import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Search, ShieldCheck } from 'lucide-react';
import { trackComplaint } from '@/lib/civicApi';

export default function TrackByNumber() {
  const navigate = useNavigate();
  const [ticket, setTicket] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const complaint = await trackComplaint(ticket, code);
      navigate(`/complaint/${complaint.ticketNumber}`, { state: { complaint, accessCode: code } });
    } catch (nextError) { setError(nextError.message || 'Unable to find this report.'); } finally { setLoading(false); }
  };
  return <div className="civic-full-page"><main className="civic-page mx-auto max-w-lg space-y-5 py-8"><button onClick={() => navigate(-1)} className="text-sm font-semibold text-teal-800">← Back</button><section className="civic-hero"><p className="text-cyan-100">Private report tracking</p><h1 className="mt-1 text-2xl font-bold">See every next step.</h1><p className="mt-2 text-sm text-cyan-50">Guest reports need both values from your receipt. No identity is shown to the public.</p></section><form onSubmit={submit} className="civic-card space-y-4 p-5"><label className="block text-sm font-semibold text-slate-800">Ticket number<input value={ticket} onChange={(event) => setTicket(event.target.value.toUpperCase())} placeholder="GS-2026-0001" className="civic-input mt-1 font-mono" autoCapitalize="characters" required /></label><label className="block text-sm font-semibold text-slate-800">Private access code<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="12-character code" className="civic-input mt-1 font-mono" autoCapitalize="characters" required /></label>{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}<button disabled={loading} className="civic-primary-button"><Search className="h-5 w-5" />{loading ? 'Checking securely…' : 'Track report'}</button></form><aside className="rounded-xl bg-cyan-50 p-4 text-sm text-cyan-950"><div className="flex gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-teal-700" /><p>Only you and authorized civic staff can access the detailed report. A ticket number alone never unlocks it.</p></div></aside><div className="text-center text-sm text-slate-600"><KeyRound className="mr-1 inline h-4 w-4" />Lost your code? Sign in with the account used to file the report.</div></main></div>;
}
