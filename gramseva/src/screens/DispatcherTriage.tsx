import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GitMerge, Route, ShieldCheck } from 'lucide-react';
import {
  getDepartments,
  getFieldOfficers,
  getStaffComplaintQueue,
  getTriageComplaints,
  overrideIntelligenceDecision,
  supabase,
} from '@/lib/supabase';
import { getConfidenceColor } from '@/lib/utils';

const PRIORITY_OPTIONS = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function DispatcherTriage() {
  const client = useQueryClient();
  const [selected, setSelected] = useState<any>(null);
  const [department, setDepartment] = useState('');
  const [officer, setOfficer] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reviewQueue = useQuery({ queryKey: ['staff-review-queue'], queryFn: () => getStaffComplaintQueue(true) });
  const triage = useQuery({ queryKey: ['triage'], queryFn: getTriageComplaints });
  const departments = useQuery({ queryKey: ['departments'], queryFn: getDepartments });
  const officers = useQuery({ queryKey: ['field-officers'], queryFn: getFieldOfficers });

  const selectReport = (item: any) => {
    setSelected(item);
    setDepartment(item.department_id || '');
    setOfficer(item.assigned_to || '');
    setCategory(item.category || 'other');
    setPriority(item.priority || 'medium');
    setReason('');
    setError('');
  };

  const route = async () => {
    if (!selected || !department || !officer || !reason.trim()) return;
    setError('');
    setIsSubmitting(true);
    try {
      const shouldOverride =
        selected.review_status === 'needs_review' ||
        category !== selected.category ||
        priority !== selected.priority;

      if (shouldOverride) {
        await overrideIntelligenceDecision(
          selected.id,
          category,
          priority,
          department,
          null,
          reason
        );
      }

      const { error: updateError } = await supabase.rpc('assign_complaint', {
        p_complaint_id: selected.id,
        p_department_id: department,
        p_officer_id: officer,
        p_reason: reason,
      });

      if (updateError) throw updateError;

      await Promise.all([
        client.invalidateQueries({ queryKey: ['triage'] }),
        client.invalidateQueries({ queryKey: ['staff-review-queue'] }),
      ]);
      setSelected(null);
      setDepartment('');
      setOfficer('');
      setCategory('');
      setPriority('medium');
      setReason('');
    } catch (nextError: any) {
      setError(nextError?.message || 'Unable to route this report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayReports = (reviewQueue.data || []).length > 0 ? reviewQueue.data : triage.data || [];

  return (
    <main className="civic-full-page">
      <div className="civic-desktop-page space-y-5">
        <header className="civic-staff-header">
          <div>
            <p className="text-cyan-100">Human review required</p>
            <h1 className="text-2xl font-bold">Triage workspace</h1>
            <p className="mt-1 text-sm text-cyan-50">
              Approve, correct, or safely route every incoming report.
            </p>
          </div>
          <span className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold">
            {(displayReports || []).length || 0} waiting
          </span>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
          <section className="civic-card overflow-hidden">
            <div className="border-b border-slate-100 p-4">
              <h2 className="font-bold text-slate-900">Review queue</h2>
              <p className="text-sm text-slate-500">
                {reviewQueue.data?.length
                  ? 'Reports requiring human override are prioritized here.'
                  : 'All incoming reports are shown when no review-only cases are pending.'}
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {(displayReports || []).map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => selectReport(item)}
                  className={`w-full p-4 text-left hover:bg-slate-50 ${selected?.id === item.id ? 'bg-teal-50' : ''}`}
                >
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-teal-800">{item.ticket_number}</p>
                      <h3 className="mt-1 font-semibold text-slate-900">{item.category}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
                    </div>
                    <span
                      className={`h-fit rounded-full px-2 py-1 text-xs font-bold ${
                        item.priority === 'critical'
                          ? 'bg-rose-50 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-1 ${
                        getConfidenceColor(Number(item.ai_confidence || 0)) === 'green'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      AI confidence {item.ai_confidence || 0}%
                    </span>
                    {item.review_status === 'needs_review' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-1 text-indigo-800">
                        <GitMerge className="h-3 w-3" />Needs review
                      </span>
                    )}
                    {item.duplicate_of && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-1 text-indigo-800">
                        <GitMerge className="h-3 w-3" />Possible duplicate
                      </span>
                    )}
                  </div>
                </button>
              ))}
              {!triage.isLoading && !(displayReports || []).length && (
                <p className="p-8 text-center text-sm text-slate-500">No reports are waiting for triage.</p>
              )}
            </div>
          </section>

          <aside className="civic-card h-fit p-5">
            <h2 className="font-bold text-slate-900">{selected ? 'Review and route' : 'Select a report'}</h2>
            {selected ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl bg-cyan-50 p-3 text-sm text-cyan-950">
                  <ShieldCheck className="mr-1 inline h-4 w-4 text-teal-700" />
                  AI gives a suggestion only. A human must approve this routing.
                </div>
                <div className="space-y-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  <p>
                    <strong>Current AI recommendation:</strong> {selected.category} / {selected.priority}
                  </p>
                  {selected.review_status && (
                    <p>
                      <strong>Review status:</strong> {selected.review_status.replace('_', ' ')}
                    </p>
                  )}
                </div>
                <label className="block text-sm font-semibold">
                  Override category
                  <input
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="civic-input mt-1"
                    placeholder="Category"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Override priority
                  <select value={priority} onChange={(event) => setPriority(event.target.value)} className="civic-input mt-1">
                    {PRIORITY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Department
                  <select value={department} onChange={(event) => setDepartment(event.target.value)} className="civic-input mt-1">
                    <option value="">Select department</option>
                    {(departments.data || []).map((item: any) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Field officer
                  <select value={officer} onChange={(event) => setOfficer(event.target.value)} className="civic-input mt-1">
                    <option value="">Select field officer</option>
                    {(officers.data || []).map((item: any) => (
                      <option key={item.id} value={item.id}>{item.full_name || item.id}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Decision reason
                  <textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="civic-input mt-1 min-h-24"
                    placeholder="Explain approval, correction, or duplicate decision"
                  />
                </label>
                {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
                <button
                  onClick={route}
                  disabled={!department || !officer || !reason.trim() || isSubmitting}
                  className="civic-primary-button"
                >
                  <Route className="h-5 w-5" />
                  {isSubmitting ? 'Routing…' : 'Override and assign'}
                </button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                Choose a report to inspect its AI recommendation and select the responsible department.
              </p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
