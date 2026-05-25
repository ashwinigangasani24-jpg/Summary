import { BarChart3, Bookmark, Layers } from 'lucide-react';
import { useSummary } from '../context/SummaryContext';

export default function StatsBar() {
  const { stats } = useSummary();
  if (!stats) return null;

  const cards = [
    { label: 'Summaries', value: stats.total_summaries, icon: Layers, color: 'cyan' },
    { label: 'Starred', value: stats.starred_count, icon: Bookmark, color: 'violet' },
    { label: 'Modes used', value: stats.modes_used?.length || 0, icon: BarChart3, color: 'emerald' },
  ];

  return (
    <div className="mb-6 grid grid-cols-3 gap-3">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <div
          key={label}
          className="glass rounded-xl p-3 dark:glass"
        >
          <Icon
            className={`mb-1 h-4 w-4 text-accent-${color === 'cyan' ? 'cyan' : color === 'violet' ? 'violet' : 'emerald'}`}
            style={{
              color: color === 'cyan' ? '#06b6d4' : color === 'violet' ? '#8b5cf6' : '#10b981',
            }}
          />
          <p className="text-xl font-bold text-white">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      ))}
    </div>
  );
}
