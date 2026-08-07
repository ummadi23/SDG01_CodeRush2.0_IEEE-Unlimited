import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, ChevronRight, Map, Search, ShieldCheck, Waves } from 'lucide-react';
import MobileLayout from '@/components/mobile/MobileLayout';
import { getResidentComplaints, supabaseConfigured } from '@/lib/supabase';
import { getPublicNearbyIssues } from '@/lib/civicApi';
import { useAuthStore } from '@/store/authStore';
import { STAGE_COPY, type ComplaintStage } from '@/lib/workflow';

const statusTone: Record<ComplaintStage, string> = {
  submitted: 'bg-sky-50 text-sky-700', triaged: 'bg-indigo-50 text-indigo-700', assigned: 'bg-blue-50 text-blue-700',
  in_progress: 'bg-amber-50 text-amber-800', resolved: 'bg-emerald-50 text-emerald-800', closed: 'bg-slate-100 text-slate-700',
  escalated: 'bg-rose-50 text-rose-800', rejected: 'bg-orange-50 text-orange-800',
};

export default function ResidentHomeNew() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const nearby = useQuery({ queryKey: ['public-nearby'], queryFn: getPublicNearbyIssues });
  const mine = useQuery({
    queryKey: ['resident-complaints', user?.id],
    queryFn: () => getResidentComplaints(user!.id),
    enabled: Boolean(user?.id && supabaseConfigured),
  });

  return (
    <MobileLayout title="GramSeva" subtitle="Your voice. Our action." showNotifications>
      <div className="civic-page space-y-5">
        <section className="civic-hero">
          <p className="text-sm text-cyan-100">Namaste{profile?.full_name ? `, ${profile.full_name}` : ''}</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">Make your neighbourhood safer and cleaner.</h2>
          <p className="mt-2 text-sm text-cyan-50">Report a problem in minutes. Track every next step with a private receipt.</p>
          <button onClick={() => navigate('/file-complaint')} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-teal-800 shadow-sm">
            <Camera className="h-5 w-5" /> Report an issue
          </button>
        </section>

        <section className="grid grid-cols-2 gap-3" aria-label="Quick actions">
          <button onClick={() => navigate('/track')} className="civic-action-card text-left"><Search className="h-5 w-5 text-blue-700" /><span>Track a report</span><small>Ticket + access code</small></button>
          <button onClick={() => navigate('/nearby')} className="civic-action-card text-left"><Map className="h-5 w-5 text-teal-700" /><span>Nearby issues</span><small>Approximate locations</small></button>
        </section>

        <section className="civic-card p-4" aria-labelledby="my-reports">
          <div className="mb-3 flex items-center justify-between"><h2 id="my-reports" className="font-bold text-slate-900">My reports</h2><Link to="/track" className="text-sm font-semibold text-teal-700">Track another</Link></div>
          {!user && <p className="text-sm text-slate-600">Sign in to keep all your reports in one secure place. Guest reports remain available with their private access code.</p>}
          {user && mine.isLoading && <p className="text-sm text-slate-500">Loading your reports…</p>}
          {user && !mine.isLoading && (!mine.data || mine.data.length === 0) && <p className="text-sm text-slate-600">No reports yet. Your next report will appear here.</p>}
          <div className="space-y-2">
            {(mine.data || []).slice(0, 3).map((complaint: any) => (
              <button key={complaint.id} onClick={() => navigate(`/complaint/${complaint.ticket_number}`)} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-slate-50">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-50"><Waves className="h-4 w-4 text-teal-700" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{complaint.category}</span><span className="block text-xs text-slate-500">{complaint.ticket_number}</span></span>
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusTone[complaint.status as ComplaintStage]}`}>{STAGE_COPY[complaint.status as ComplaintStage]?.label || complaint.status}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="civic-card overflow-hidden" aria-labelledby="nearby-preview">
          <div className="flex items-center justify-between p-4 pb-2"><h2 id="nearby-preview" className="font-bold text-slate-900">Nearby issues</h2><Link to="/nearby" className="inline-flex items-center text-sm font-semibold text-teal-700">Explore <ChevronRight className="h-4 w-4" /></Link></div>
          <div className="mx-4 mb-3 rounded-xl bg-gradient-to-br from-cyan-50 to-blue-50 p-3 text-xs text-slate-600"><span className="mr-1 inline-flex align-middle"><ShieldCheck className="h-4 w-4 text-teal-700" /></span> Locations are rounded to protect residents. Exact addresses and evidence are never public.</div>
          <div className="divide-y divide-slate-100">
            {(nearby.data || []).slice(0, 3).map((issue) => <div key={issue.id} className="flex items-center gap-3 px-4 py-3"><span className="h-2.5 w-2.5 rounded-full bg-teal-500" /><span className="min-w-0 flex-1 text-sm font-medium text-slate-800">{issue.category}<span className="ml-2 text-xs font-normal text-slate-500">{issue.areaLabel}</span></span><span className="text-xs text-slate-500">{STAGE_COPY[issue.status].label}</span></div>)}
          </div>
        </section>
      </div>
    </MobileLayout>
  );
}
