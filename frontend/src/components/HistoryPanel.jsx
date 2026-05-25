import { useEffect } from 'react';
import { Clock, Search, Star, Trash2 } from 'lucide-react';
import { useSummary } from '../context/SummaryContext';

const modeLabels = {
  short: 'Short',
  detailed: 'Detailed',
  bullet: 'Bullets',
  key_insights: 'Insights',
};

export default function HistoryPanel({ starredOnly = false }) {
  const {
    history,
    historyTotal,
    historyLoading,
    searchQuery,
    setSearchQuery,
    fetchHistory,
    loadFromHistory,
    toggleStar,
    deleteFromHistory,
    setStarredOnly,
  } = useSummary();

  useEffect(() => {
    setStarredOnly(starredOnly);
    fetchHistory();
  }, [starredOnly]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchHistory(searchQuery);
  };

  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <h2 className="font-display text-lg font-semibold text-white">
        {starredOnly ? 'Starred summaries' : 'Your history'}
      </h2>
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, keywords, content..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-cyan-500/20 px-4 py-2 text-sm font-medium text-cyan-300 hover:bg-cyan-500/30"
        >
          Search
        </button>
      </form>
      <p className="text-xs text-slate-500">{historyTotal} saved</p>
      {historyLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">
          {starredOnly ? 'No starred items yet.' : 'No summaries yet — create one!'}
        </p>
      ) : (
        <ul className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {history.map((item) => (
            <li
              key={item.id}
              className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-cyan-400/30"
            >
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => toggleStar(item.id)}
                  className="mt-0.5 text-slate-500 hover:text-amber-400"
                >
                  <Star
                    className={`h-4 w-4 ${item.is_starred ? 'fill-amber-400 text-amber-400' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => loadFromHistory(item.id)}
                  className="flex-1 text-left"
                >
                  <p className="line-clamp-1 font-medium text-white">{item.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.summary_text}</p>
                  <div className="mt-2 flex gap-3 text-[10px] text-slate-600">
                    <span className="rounded bg-white/10 px-2 py-0.5">
                      {modeLabels[item.summary_mode] || item.summary_mode}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteFromHistory(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
