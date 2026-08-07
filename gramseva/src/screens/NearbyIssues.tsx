import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, MapPin, ShieldCheck, Users } from 'lucide-react';
import MobileLayout from '@/components/mobile/MobileLayout';
import { followIssue, getPublicNearbyIssues } from '@/lib/civicApi';
import { STAGE_COPY } from '@/lib/workflow';
import { useAuthStore } from '@/store/authStore';
import LocationMap from '@/components/map/LocationMap';

export default function NearbyIssues() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const issues = useQuery({ queryKey: ['public-nearby'], queryFn: getPublicNearbyIssues });
  const follow = useMutation({ mutationFn: followIssue, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['public-nearby'] }) });
  return (
    <MobileLayout title="Nearby issues" subtitle="Approximate map for community awareness" showBack>
      <div className="civic-page space-y-4">
        <div className="rounded-xl bg-cyan-50 p-3 text-sm text-cyan-950"><div className="flex gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-teal-700" /><p>Locations are rounded to roughly a ward area. We never show a resident’s address, identity, photos, or description here.</p></div></div>
        <LocationMap publicIssues={(issues.data || []).map((issue) => ({ id: issue.id, category: issue.category, status: STAGE_COPY[issue.status].label, latitude: issue.latitude, longitude: issue.longitude, areaLabel: issue.areaLabel }))} heightClassName="h-72" />
        <section className="civic-card divide-y divide-slate-100">
          {(issues.data || []).map((issue) => <article key={issue.id} className="p-4"><div className="flex gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-teal-50"><MapPin className="h-5 w-5 text-teal-700" /></span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><h2 className="font-semibold text-slate-900">{issue.category}</h2><span className="whitespace-nowrap text-xs font-medium text-slate-500">{STAGE_COPY[issue.status].label}</span></div><p className="mt-1 text-sm text-slate-500">{issue.areaLabel} · {new Date(issue.createdAt).toLocaleDateString('en-IN')}</p><div className="mt-3 flex items-center justify-between"><span className="inline-flex items-center gap-1 text-xs text-slate-500"><Users className="h-3.5 w-3.5" />{issue.followerCount || 0} following</span>{user ? <button onClick={() => follow.mutate(issue.id)} disabled={follow.isPending} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-teal-200 px-3 text-xs font-bold text-teal-800"><Bell className="h-3.5 w-3.5" />Follow</button> : <span className="text-xs text-slate-500">Sign in to follow</span>}</div></div></div></article>)}
          {issues.isLoading && <p className="p-4 text-sm text-slate-500">Loading nearby issues…</p>}
          {issues.isError && <p role="alert" className="p-4 text-sm text-rose-700">Nearby issues are unavailable right now.</p>}
        </section>
      </div>
    </MobileLayout>
  );
}
