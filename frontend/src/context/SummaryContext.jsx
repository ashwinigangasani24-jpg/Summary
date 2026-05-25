import { createContext, useCallback, useContext, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const SummaryContext = createContext(null);

export const SUMMARY_MODES = [
  { id: 'short', label: 'Short', emoji: '⚡', description: '2-4 sentences' },
  { id: 'detailed', label: 'Detailed', emoji: '📖', description: 'Full overview' },
  { id: 'bullet', label: 'Bullets', emoji: '📌', description: 'Scannable list' },
  { id: 'key_insights', label: 'Insights', emoji: '💡', description: 'Key takeaways' },
];

export function SummaryProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [content, setContent] = useState('');
  const [mode, setMode] = useState('short');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [starredOnly, setStarredOnly] = useState(false);
  const [activeTab, setActiveTab] = useState('summarize');
  const [stats, setStats] = useState(null);

  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await api.stats();
      setStats(data);
    } catch {
      setStats(null);
    }
  }, [isAuthenticated]);

  const analyze = useCallback(async () => {
    if (!content.trim() || content.trim().length < 50) {
      setError('Paste at least 50 characters of content.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.analyze({
        content: content.trim(),
        mode,
        title: title.trim() || undefined,
        save: true,
      });
      setResult(data);
      fetchHistory();
      fetchStats();
    } catch (err) {
      setError(err.message || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  }, [content, mode, title, fetchStats]);

  const fetchHistory = useCallback(
    async (q = searchQuery) => {
      if (!isAuthenticated) return;
      setHistoryLoading(true);
      try {
        const data = await api.listSummaries({
          q: q || undefined,
          starredOnly,
          page: 1,
          pageSize: 30,
        });
        setHistory(data.items);
        setHistoryTotal(data.total);
      } catch (err) {
        setHistory([]);
        setError(err.message);
      } finally {
        setHistoryLoading(false);
      }
    },
    [searchQuery, starredOnly, isAuthenticated]
  );

  const loadFromHistory = useCallback(async (id) => {
    try {
      const item = await api.getSummary(id);
      setContent(item.original_content);
      setMode(item.summary_mode);
      setTitle(item.title);
      setResult({
        summary: item.summary_text,
        mode: item.summary_mode,
        demo_mode: false,
        metadata: {
          keywords: item.keywords ? item.keywords.split(', ') : [],
          reading_time_minutes: item.reading_time_minutes,
          word_count: 0,
          sentiment_label: item.sentiment_label,
          sentiment_score: item.sentiment_score,
        },
        saved_id: item.id,
      });
      setActiveTab('summarize');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const toggleStar = useCallback(
    async (id) => {
      try {
        await api.toggleStar(id);
        fetchHistory();
        fetchStats();
      } catch (err) {
        setError(err.message);
      }
    },
    [fetchHistory, fetchStats]
  );

  const deleteFromHistory = useCallback(
    async (id) => {
      try {
        await api.deleteSummary(id);
        fetchHistory();
        fetchStats();
        if (result?.saved_id === id) setResult(null);
      } catch (err) {
        setError(err.message);
      }
    },
    [fetchHistory, fetchStats, result]
  );

  const clearForm = useCallback(() => {
    setContent('');
    setTitle('');
    setResult(null);
    setError(null);
  }, []);

  const loadSample = useCallback((sample) => {
    setContent(sample.content);
    setTitle(sample.label);
    setError(null);
  }, []);

  return (
    <SummaryContext.Provider
      value={{
        content,
        setContent,
        mode,
        setMode,
        title,
        setTitle,
        loading,
        error,
        setError,
        result,
        history,
        historyTotal,
        historyLoading,
        searchQuery,
        setSearchQuery,
        starredOnly,
        setStarredOnly,
        activeTab,
        setActiveTab,
        stats,
        analyze,
        fetchHistory,
        fetchStats,
        loadFromHistory,
        toggleStar,
        deleteFromHistory,
        clearForm,
        loadSample,
      }}
    >
      {children}
    </SummaryContext.Provider>
  );
}

export function useSummary() {
  const ctx = useContext(SummaryContext);
  if (!ctx) throw new Error('useSummary must be used within SummaryProvider');
  return ctx;
}
