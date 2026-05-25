import { useEffect } from 'react';
import { Bookmark, History, Zap } from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import Navbar from './components/Navbar';
import HistoryPanel from './components/HistoryPanel';
import SummarizePanel from './components/SummarizePanel';
import StatsBar from './components/StatsBar';
import { useAuth } from './context/AuthContext';
import { useSummary } from './context/SummaryContext';

export default function App() {
  const { isAuthenticated } = useAuth();
  const { activeTab, setActiveTab, fetchHistory, fetchStats } = useSummary();

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
      if (activeTab === 'history') fetchHistory();
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated) return <LoginScreen />;

  return (
    <div className="mesh-bg min-h-screen text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <StatsBar />
        <div className="mb-6 flex gap-2 rounded-xl glass p-1">
          <TabButton active={activeTab === 'summarize'} onClick={() => setActiveTab('summarize')} icon={Zap} label="Summarize" />
          <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={History} label="History" />
          <TabButton active={activeTab === 'starred'} onClick={() => setActiveTab('starred')} icon={Bookmark} label="Starred" />
        </div>
        {activeTab === 'summarize' ? <SummarizePanel /> : <HistoryPanel starredOnly={activeTab === 'starred'} />}
      </main>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
        active
          ? 'bg-gradient-to-r from-cyan-500/30 to-violet-500/30 text-white'
          : 'text-slate-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
