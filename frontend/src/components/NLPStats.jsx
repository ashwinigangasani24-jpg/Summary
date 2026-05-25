import { Clock, Hash, Smile } from 'lucide-react';

const sentimentStyle = {
  positive: 'text-emerald-400 bg-emerald-500/10',
  negative: 'text-red-400 bg-red-500/10',
  neutral: 'text-slate-400 bg-white/5',
};

export default function NLPStats({ metadata }) {
  if (!metadata) return null;
  const sClass = sentimentStyle[metadata.sentiment_label] || sentimentStyle.neutral;

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="mb-2 flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
          <Hash className="h-3 w-3" /> Keywords
        </div>
        <div className="flex flex-wrap gap-1">
          {metadata.keywords?.length ? (
            metadata.keywords.slice(0, 6).map((kw) => (
              <span key={kw} className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-300">
                {kw}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-600">—</span>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
          <Clock className="h-3 w-3" /> Read time
        </div>
        <p className="text-lg font-bold text-white">
          {metadata.reading_time_minutes}
          <span className="text-xs font-normal text-slate-500"> min</span>
        </p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
          <Smile className="h-3 w-3" /> Sentiment
        </div>
        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${sClass}`}>
          {metadata.sentiment_label}
        </span>
      </div>
    </div>
  );
}
