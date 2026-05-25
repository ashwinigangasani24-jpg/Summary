import { FileText, Trash2 } from 'lucide-react';
import { useSummary } from '../context/SummaryContext';
import SampleTemplates from './SampleTemplates';

export default function ContentInput() {
  const { content, setContent, title, setTitle, clearForm } = useSummary();
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500">
          Quick samples
        </label>
        <SampleTemplates />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-slate-400">Title (optional)</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Name this summary..."
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-400">
            <FileText className="h-4 w-4" />
            Content
          </label>
          <span className={`text-xs ${charCount < 50 ? 'text-amber-400' : 'text-slate-500'}`}>
            {words} words · {charCount} chars
          </span>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste articles, blogs, research, or YouTube transcripts..."
          rows={11}
          className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>
      {content && (
        <button
          type="button"
          onClick={clearForm}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear all
        </button>
      )}
    </div>
  );
}
