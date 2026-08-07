import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, CheckCircle2, MapPin, Navigation, UserRound } from 'lucide-react';
import { getComplaint, supabase } from '@/lib/supabase';
import { STAFF_TRANSITIONS, STAGE_COPY, type ComplaintStage } from '@/lib/workflow';
import { uploadComplaintEvidence } from '@/lib/civicApi';
import { queueAction } from '@/pwa/offlineQueue';

export default function OfficerComplaint() {
  const { complaintId } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');
  const [nextStage, setNextStage] = useState<ComplaintStage | ''>('');
  const [evidence, setEvidence] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const record = useQuery({ queryKey: ['officer-complaint', complaintId], queryFn: () => getComplaint(complaintId!), enabled: Boolean(complaintId) });
  const item: any = record.data;

  const save = async () => {
    if (!nextStage || !reason.trim() || !complaintId) return;
    setSaving(true); setError('');
    try {
      if (!navigator.onLine) {
        await queueAction('officer_status_update', { complaintId, nextStage, reason, notes, evidence });
        navigate('/officer-queue');
        return;
      }
      const paths: string[] = [];
      for (const file of evidence) paths.push(await uploadComplaintEvidence(file, complaintId));
      const { error: updateError } = await supabase.rpc('transition_complaint', { p_complaint_id: complaintId, p_status: nextStage, p_reason: reason, p_notes: notes, p_photos: paths });
      if (updateError) throw updateError;
      await client.invalidateQueries({ queryKey: ['officer-complaint', complaintId] });
      navigate('/officer-queue');
    } catch (nextError: any) {
      setError(nextError?.message || 'We could not save this update.');
    } finally { setSaving(false); }
  };

  if (record.isLoading) return <div className="civic-page py-10 text-sm text-slate-500">Loading work order…</div>;
  if (!item) return <div className="civic-page py-10 text-sm text-rose-700">Work order unavailable.</div>;
  const destination = item.location_lat != null && item.location_lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${item.location_lat},${item.location_lng}` : null;

  return <main className="civic-full-page"><div className="civic-page mx-auto max-w-2xl space-y-4 py-5">
    <div className="flex items-center justify-between"><button onClick={() => navigate(-1)} className="text-sm font-semibold text-teal-800">← Queue</button><button onClick={() => navigate('/account')} className="inline-flex items-center gap-1 text-sm font-semibold text-teal-800"><UserRound className="h-4 w-4" />Account</button></div>
    <section className="civic-card p-5"><p className="font-mono text-sm font-bold text-teal-800">{item.ticket_number}</p><h1 className="mt-1 text-xl font-bold text-slate-900">{item.category}</h1><p className="mt-3 text-sm text-slate-700">{item.description}</p><div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><MapPin className="mr-1 inline h-4 w-4 text-teal-700" />{item.location_address || 'Location pending confirmation'}</div>{destination && <a href={destination} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-teal-200 px-3 text-sm font-bold text-teal-800"><Navigation className="h-4 w-4" />Open navigation</a>}</section>
    <section className="civic-card p-5"><h2 className="font-bold text-slate-900">Update field work</h2><p className="mt-1 text-sm text-slate-600">Every update is permanently recorded with your reason.</p><label className="mt-4 block text-sm font-semibold">Next status<select value={nextStage} onChange={(event) => setNextStage(event.target.value as ComplaintStage)} className="civic-input mt-1"><option value="">Select an action</option>{(STAFF_TRANSITIONS[item.status as ComplaintStage] || []).map((stage) => <option key={stage} value={stage}>{STAGE_COPY[stage].label}</option>)}</select></label><label className="mt-3 block text-sm font-semibold">Reason (required)<textarea value={reason} onChange={(event) => setReason(event.target.value)} className="civic-input mt-1 min-h-20" placeholder="What happened on site?" /></label><label className="mt-3 block text-sm font-semibold">Work notes<label className="mt-1 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-teal-200 bg-teal-50 text-sm text-teal-800"><Camera className="mb-1 h-5 w-5" />Add before/after evidence<input className="sr-only" type="file" accept="image/*" multiple onChange={(event) => setEvidence(Array.from(event.target.files || []).slice(0, 3))} /></label>{evidence.length > 0 && <p className="mt-2 text-xs text-teal-800">{evidence.length} evidence photo(s) ready to upload securely.</p>}<textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="civic-input mt-2 min-h-16" placeholder="Optional completion notes" /></label>{error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}<button disabled={!nextStage || !reason.trim() || saving} onClick={save} className="civic-primary-button mt-4"><CheckCircle2 className="h-5 w-5" />{saving ? 'Saving evidence…' : 'Save auditable update'}</button></section>
  </div></main>;
}
