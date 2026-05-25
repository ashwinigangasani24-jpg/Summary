import { useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { useSummary } from '../context/SummaryContext';
import { downloadSummaryPdf } from '../utils/pdf';
import NLPStats from './NLPStats';

export default function SummaryResult() {
  const { result, title, mode, analyze, loading } = useSummary();
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {result.demo_mode && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Demo mode active — add OPENAI_API_KEY in backend/.env for real AI summaries.
        </div>
      )}
      <NLPStats metadata={result.metadata} />
      <div className="rounded-xl border border-white/10 bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
          <span className="text-sm font-medium text-white">Summary</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={analyze}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-400 hover:text-cyan-300"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-400 hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadSummaryPdf({
                  title: title || 'Summary',
                  summary: result.summary,
                  mode: result.mode,
                  metadata: result.metadata,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs text-cyan-300"
            >
              <Download className="h-3 w-3" />
              PDF
            </button>
          </div>
        </div>
        <div className="whitespace-pre-wrap px-4 py-4 text-sm leading-relaxed text-slate-300">
          {result.summary}
        </div>
      </div>
    </div>
  );
}
