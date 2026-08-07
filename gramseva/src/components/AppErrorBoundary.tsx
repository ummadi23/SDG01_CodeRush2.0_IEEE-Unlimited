import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Prevents a device/API rendering error from becoming a blank white screen. */
export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('GramSeva screen error', error, info); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="grid min-h-screen place-items-center bg-slate-50 p-5"><section className="max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm"><AlertTriangle className="mx-auto h-10 w-10 text-amber-600" /><h1 className="mt-3 text-xl font-bold text-slate-900">This screen needs to reload</h1><p className="mt-2 text-sm text-slate-600">Your report has not been sent again automatically. Check your connection, then reload safely.</p><button onClick={() => window.location.assign('/role-select')} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-4 font-semibold text-white"><RefreshCw className="h-4 w-4" />Return to GramSeva</button></section></main>;
  }
}
