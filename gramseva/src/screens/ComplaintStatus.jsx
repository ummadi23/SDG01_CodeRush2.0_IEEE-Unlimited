import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Clock3, FileWarning, ShieldCheck, ThumbsDown, ThumbsUp } from 'lucide-react';
import { getComplaintByTicket, subscribeToComplaint, verifyResolution } from '@/lib/supabase';
import { STAGE_COPY } from '@/lib/workflow';
import { formatDateTime, formatSLARemaining } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const orderedStages = ['submitted', 'triaged', 'assigned', 'in_progress', 'resolved', 'closed'];

export default function ComplaintStatus() {
  const { ticketNo } = useParams(); const location = useLocation(); const navigate = useNavigate(); const { user } = useAuthStore();
  const [complaint, setComplaint] = useState(location.state?.complaint || null); const [error, setError] = useState(''); const [verifying, setVerifying] = useState(false);
  useEffect(() => {
    if (complaint || !user) return;
    getComplaintByTicket(ticketNo).then(setComplaint).catch(() => setError('Open this report from your secure tracker or your signed-in report list.'));
  }, [complaint, ticketNo, user]);
  useEffect(() => {
    if (!complaint?.id || !user) return;
    const channel = subscribeToComplaint(complaint.id, (payload) => setComplaint((current) => ({ ...current, ...payload.new, ticketNumber: payload.new.ticket_number || current.ticketNumber })));
    return () => { supabaseRemove(channel); };
  }, [complaint?.id, user]);
  const verify = async (accepted) => {
    if (!complaint?.id) return; setVerifying(true); setError('');
    try { const updated = await verifyResolution(complaint.id, accepted, undefined, accepted ? 'Resident confirmed the repair.' : 'Resident says the issue is not fixed.'); setComplaint((current) => ({ ...current, ...updated })); }
    catch (nextError) { setError(nextError.message || 'We could not save your verification.'); } finally { setVerifying(false); }
  };
  if (!complaint) return <main className="civic-full-page"><div className="civic-page py-12 text-center"><FileWarning className="mx-auto h-10 w-10 text-amber-600" /><h1 className="mt-3 text-xl font-bold text-slate-900">Secure tracker required</h1><p className="mt-2 text-sm text-slate-600">{error || 'Loading your report…'}</p><button onClick={() => navigate('/track')} className="civic-primary-button mt-5">Track securely</button></div></main>;
  const stage = complaint.status || 'submitted'; const stageIndex = Math.max(0, orderedStages.indexOf(stage)); const sla = complaint.slaDeadline || complaint.sla_deadline ? formatSLARemaining(complaint.slaDeadline || complaint.sla_deadline) : null;
  return <main className="civic-full-page"><div className="civic-page mx-auto max-w-2xl space-y-4 py-5"><button onClick={() => navigate(-1)} className="text-sm font-semibold text-teal-800">← Back</button><section className="civic-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-mono text-sm font-semibold text-teal-800">{complaint.ticketNumber || complaint.ticket_number}</p><h1 className="mt-1 text-xl font-bold text-slate-900">{STAGE_COPY[stage]?.label || stage}</h1><p className="mt-1 text-sm text-slate-600">{STAGE_COPY[stage]?.detail}</p></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{complaint.category}</span></div>{sla && <div className={`mt-4 rounded-xl p-3 text-sm ${sla.status === 'breached' ? 'bg-rose-50 text-rose-900' : 'bg-slate-50 text-slate-700'}`}><Clock3 className="mr-1 inline h-4 w-4" />{sla.text} · next service target</div>}</section><section className="civic-card p-5"><h2 className="font-bold text-slate-900">Progress</h2><ol className="mt-4 space-y-4">{orderedStages.map((item, index) => <li key={item} className="flex gap-3"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${index <= stageIndex ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-400'}`}>{index < stageIndex ? '✓' : index + 1}</span><div><p className="text-sm font-semibold text-slate-800">{STAGE_COPY[item].label}</p>{index === stageIndex && <p className="text-xs text-slate-500">Current step</p>}</div></li>)}</ol></section><section className="civic-card p-5"><h2 className="font-bold text-slate-900">Report details</h2><p className="mt-2 text-sm text-slate-700">{complaint.description}</p>{complaint.address || complaint.location_address ? <p className="mt-3 text-xs text-slate-500">Location: {complaint.address || complaint.location_address}</p> : null}<p className="mt-3 text-xs text-slate-500">Filed {formatDateTime(complaint.createdAt || complaint.created_at)}</p></section>{stage === 'resolved' && user && <section className="civic-card p-5"><h2 className="font-bold text-slate-900">Was this fixed?</h2><p className="mt-1 text-sm text-slate-600">Your answer closes the loop and helps the team improve.</p><div className="mt-4 grid grid-cols-2 gap-3"><button disabled={verifying} onClick={() => verify(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 font-semibold text-white"><ThumbsUp className="h-4 w-4" />Yes, fixed</button><button disabled={verifying} onClick={() => verify(false)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 font-semibold text-rose-800"><ThumbsDown className="h-4 w-4" />Not fixed</button></div></section>}{error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}<aside className="rounded-xl bg-cyan-50 p-4 text-sm text-cyan-950"><ShieldCheck className="mr-2 inline h-5 w-5 text-teal-700" />Your personal details and exact evidence remain protected.</aside></div></main>;
}

function supabaseRemove(channel) { channel?.unsubscribe?.(); }
