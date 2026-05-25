import { SUMMARY_MODES } from '../context/SummaryContext';

export default function ModeSelector({ mode, setMode }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {SUMMARY_MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => setMode(m.id)}
          className={`rounded-xl border p-3 text-center transition ${
            mode === m.id
              ? 'border-cyan-400/50 bg-cyan-500/15 shadow-glow'
              : 'border-white/10 bg-white/5 hover:border-white/20'
          }`}
        >
          <span className="text-xl">{m.emoji}</span>
          <p className="mt-1 text-xs font-semibold text-white">{m.label}</p>
          <p className="text-[10px] text-slate-500">{m.description}</p>
        </button>
      ))}
    </div>
  );
}
