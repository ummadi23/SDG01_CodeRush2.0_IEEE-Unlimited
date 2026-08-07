import { Link, useLocation } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

/** Keeps account/logout reachable from full-screen staff workspaces. */
export default function AccountShortcut() {
  const location = useLocation();
  const { profile } = useAuthStore();
  if (!profile || profile.role === 'resident' || location.pathname === '/account') return null;
  return <Link to="/account" className="fixed right-4 top-4 z-[60] inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950/85 px-3 text-sm font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-900"><UserRound className="h-4 w-4" />Account</Link>;
}
