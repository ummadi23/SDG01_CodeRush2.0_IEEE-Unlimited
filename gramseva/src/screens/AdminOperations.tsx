import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, BarChart3, Clock3, ShieldCheck, UsersRound } from 'lucide-react';
import { getDashboardStats, getDepartmentPerformance } from '@/lib/supabase';
import { getPublicNearbyIssues } from '@/lib/civicApi';
import LocationMap from '@/components/map/LocationMap';

export default function AdminOperations() {
  const stats = useQuery({ queryKey: ['dashboard-stats'], queryFn: getDashboardStats });
  const departments = useQuery({ queryKey: ['department-performance'], queryFn: getDepartmentPerformance });
  const map = useQuery({ queryKey: ['public-nearby'], queryFn: getPublicNearbyIssues });
  const dashboard: any = stats.data || {};
  const publicPoints = (map.data || []).map((issue) => ({ id: issue.id, category: issue.category, status: issue.status, latitude: issue.latitude, longitude: issue.longitude, areaLabel: issue.areaLabel }));
  return <main className="civic-full-page"><div className="civic-desktop-page space-y-5"><header className="civic-staff-header"><div><p className="text-cyan-100">Privacy-preserving operations</p><h1 className="text-2xl font-bold">Civic performance</h1><p className="mt-1 text-sm text-cyan-50">Aggregate service delivery insights. No resident identity or exact home address is shown.</p></div><ShieldCheck className="h-9 w-9 text-cyan-100" /></header><section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Tile icon={<BarChart3 />} label="Open reports" value={dashboard.total_open ?? '—'} /><Tile icon={<Clock3 />} label="SLA risk" value={dashboard.sla_at_risk ?? '—'} /><Tile icon={<UsersRound />} label="Human overrides" value={dashboard.human_overrides ?? '—'} /><Tile icon={<AlertTriangle />} label="Duplicate clusters" value={dashboard.duplicate_clusters ?? '—'} /></section><section className="grid gap-5 lg:grid-cols-2"><article className="civic-card p-5"><h2 className="font-bold text-slate-900">Ward-level hotspots</h2><p className="mt-1 text-sm text-slate-500">Only the same coarsened markers visible to residents are used here.</p><div className="mt-4"><LocationMap publicIssues={publicPoints} heightClassName="h-80" /></div></article><article className="civic-card p-5"><h2 className="font-bold text-slate-900">Department performance</h2><div className="mt-4 space-y-3">{(departments.data || []).map((item: any) => <div key={item.department_id || item.name} className="rounded-xl bg-slate-50 p-3"><div className="flex justify-between"><span className="font-semibold text-slate-800">{item.department_name || item.name}</span><span className="text-sm text-slate-500">{item.resolution_rate ?? '—'}% resolved</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, Number(item.resolution_rate || 0))}%` }} /></div></div>)}{departments.isLoading && <p className="text-sm text-slate-500">Loading department metrics…</p>}{departments.isError && <p className="text-sm text-rose-700">Department metrics are unavailable.</p>}</div></article></section></div></main>;
}

function Tile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return <div className="civic-card flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-700">{icon}</span><div><p className="text-2xl font-bold text-slate-900">{value}</p><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p></div></div>;
}
