import { SAMPLE_TEMPLATES } from '../data/samples';
import { useSummary } from '../context/SummaryContext';

export default function SampleTemplates() {
  const { loadSample } = useSummary();

  return (
    <div className="flex flex-wrap gap-2">
      {SAMPLE_TEMPLATES.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => loadSample(s)}
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-300"
        >
          {s.icon} {s.label}
        </button>
      ))}
    </div>
  );
}
