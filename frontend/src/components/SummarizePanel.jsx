import { Sparkles } from 'lucide-react';
import { useSummary } from '../context/SummaryContext';
import ContentInput from './ContentInput';
import LoadingSpinner from './LoadingSpinner';
import ModeSelector from './ModeSelector';
import SummaryResult from './SummaryResult';

export default function SummarizePanel() {
  const { mode, setMode, loading, error, analyze, result } = useSummary();

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="glass rounded-2xl p-5 space-y-5">
        <h2 className="font-display text-lg font-semibold text-white">Input</h2>
        <ContentInput />
        <div>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
            Summary mode
          </h3>
          <ModeSelector mode={mode} setMode={setMode} />
        </div>
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        <button
          type="button"
          onClick={analyze}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3.5 font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Summarizing...' : 'Generate Summary'}
        </button>
      </div>
      <div className="glass rounded-2xl p-5">
        <h2 className="mb-4 font-display text-lg font-semibold text-white">Output</h2>
        {loading ? (
          <LoadingSpinner />
        ) : result ? (
          <SummaryResult />
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <Sparkles className="mb-3 h-12 w-12 text-slate-700" />
            <p className="text-sm">Your summary appears here</p>
          </div>
        )}
      </div>
    </div>
  );
}
