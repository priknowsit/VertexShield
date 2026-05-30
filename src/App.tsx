import React, { useState, useEffect } from 'react';
import { 
  Shield, Network, FolderGit, Cpu, User, Calendar, 
  RefreshCw, AlertCircle, Database, HelpCircle, CheckCircle2 
} from 'lucide-react';
import { SecurityAssessment, DashboardStats } from './types.js';
import Dashboard from './components/Dashboard.tsx';
import AssessmentCenter from './components/AssessmentCenter.tsx';
import ReportViewer from './components/ReportViewer.tsx';

export default function App() {
  const [view, setView] = useState<'dashboard' | 'operations' | 'report'>('dashboard');
  const [assessments, setAssessments] = useState<SecurityAssessment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalAssessments: 0,
    averageRiskScore: 0,
    criticalAssetsCount: 0,
    threatFindingDistribution: {}
  });
  const [loading, setLoading] = useState(true);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Fetch index lists and current stats
  const refreshData = async () => {
    try {
      setGlobalError(null);
      const [resAssessments, resStats] = await Promise.all([
        fetch('/api/assessments'),
        fetch('/api/stats')
      ]);

      if (!resAssessments.ok || !resStats.ok) {
        throw new Error('Server returned invalid payload indicators.');
      }

      const list: SecurityAssessment[] = await resAssessments.json();
      const summary: DashboardStats = await resStats.json();

      setAssessments(list);
      
      // Enhance summary with ordered list of recent assessments
      setStats({
        ...summary,
        recentAssessments: list
      });

    } catch (err: any) {
      console.error('Data synchronization failed:', err);
      setGlobalError('Platform telemetry disconnected. Retrying backend links...');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    refreshData();
  }, []);

  // Polling thread for in-flight audits or active checkups
  useEffect(() => {
    const hasActiveScan = assessments.some(a => a.status === 'checking');
    if (!hasActiveScan) return;

    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/assessments');
        if (res.ok) {
          const list: SecurityAssessment[] = await res.json();
          setAssessments(list);

          // Update active graphs/stats as agent results complete
          const resStats = await fetch('/api/stats');
          if (resStats.ok) {
            const summary = await resStats.json();
            setStats({ ...summary, recentAssessments: list });
          }
        }
      } catch (err) {
        console.error('Log stream polling failed:', err);
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [assessments]);

  // Triggers launch action on backend
  const handleLaunchScan = async (target: string) => {
    try {
      setGlobalError(null);
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server rejected audit initialization parameters.');
      }

      const newScan: SecurityAssessment = await response.json();
      
      // Update local states, transition into active operations tab
      setAssessments(prev => [newScan, ...prev]);
      setSelectedId(newScan.id);
      setView('operations');
      
    } catch (err: any) {
      setGlobalError(err.message || 'Scan dispatch failed.');
    }
  };

  // Delete historical audit logs
  const handleDeleteAssessment = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you certain you wish to wipe this security assessment from historical registers?')) return;

    try {
      const response = await fetch(`/api/assessments/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setAssessments(prev => prev.filter(a => a.id !== id));
        refreshData();
        if (selectedId === id) setSelectedId(null);
      } else {
        throw new Error('Failed to wipe record');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const activeScanItem = assessments.find(a => a.id === selectedId) || null;

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-200 flex flex-col font-sans transition-all selection:bg-sky-500/30 selection:text-white">
      
      {/* GLOBAL GLOW BACKDROPS */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-sky-950/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="fixed bottom-10 right-1/4 w-[400px] h-[400px] bg-emerald-950/5 rounded-full blur-[110px] pointer-events-none -z-10" />

      {/* TOP HEADERS NAVIGATION BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/60 border-b border-slate-800/80 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 transition-colors">
        
        {/* Brand logo container */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shadow-[0_0_15px_rgba(14,165,233,0.4)]">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-center">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent font-mono">VertexShield</span>
                <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-400/20">v2.5</span>
              </div>
              <span className="text-[9px] text-slate-600 font-mono tracking-wider uppercase">Agentic Security Core</span>
            </div>
          </div>
        </div>

        {/* Dynamic Nav Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/60 p-1 border border-slate-800/80 rounded-lg">
          <button
            onClick={() => { setView('dashboard'); setSelectedId(null); }}
            className={`px-4 py-1.5 rounded-md text-xs font-medium tracking-tight transition-all cursor-pointer ${
              view === 'dashboard' && !selectedId
                ? 'bg-sky-600 text-white shadow-[0_0_20px_rgba(2,132,199,0.3)] font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setView('operations')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium tracking-tight transition-all cursor-pointer ${
              view === 'operations' || (selectedId && activeScanItem?.status === 'checking')
                ? 'bg-sky-600 text-white shadow-[0_0_20px_rgba(2,132,199,0.3)] font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Agent Operations
            {assessments.some(a => a.status === 'checking') && (
              <span className="ml-1.5 inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
            )}
          </button>
        </div>

        {/* SOC Live parameters info panel */}
        <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
          <div className="hidden lg:flex flex-col text-right">
            <div className="flex items-center gap-1.5 self-end">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-emerald-500 font-medium">6 AGENTS ONLINE</span>
            </div>
            <span className="text-slate-600">SOC OPERATOR: robinisgenuine@gmail.com</span>
          </div>
          <button 
            onClick={refreshData}
            className="p-2 hover:bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Sync Database"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-hover" />
          </button>
        </div>

      </header>

      {/* GLOBAL TELEMETRY ERROR ALERTS BANNER */}
      {globalError && (
        <div className="bg-rose-500/10 border-y border-rose-500/20 text-rose-400 px-6 py-2.5 text-xs font-mono flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{globalError}</span>
        </div>
      )}

      {/* CORE WORKSPACE INNER CONTENT VIEWPORTS */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
        
        {loading ? (
          <div className="h-[400px] flex flex-col items-center justify-center text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-sky-500 animate-spin" />
            <div>
              <p className="text-sm text-slate-300 font-mono">Initializing VertexShield Telemetry Links...</p>
              <p className="text-xs text-slate-500 mt-1">Connecting to Cloud SQL and passive scan buffers...</p>
            </div>
          </div>
        ) : selectedId && activeScanItem && activeScanItem.status !== 'checking' ? (
          
          /* VIEW 1: DETAILED COMPLETED FILE REPORT */
          <ReportViewer 
            assessment={activeScanItem} 
            onBackClick={() => { setSelectedId(null); setView('dashboard'); }} 
          />

        ) : view === 'dashboard' ? (
          
          /* VIEW 2: EXECUTIVE DASHBOARD LANDING */
          <Dashboard
            stats={stats}
            onSelectAssessment={(id) => { setSelectedId(id); setView('report'); }}
            onNewScanClick={() => setView('operations')}
            onDeleteAssessment={handleDeleteAssessment}
          />

        ) : (
          
          /* VIEW 3: LIVE AGENT OPERATIONS scan console */
          <AssessmentCenter
            activeScan={activeScanItem || (assessments.length > 0 ? assessments[0] : null)}
            onLaunchScan={handleLaunchScan}
            onRefreshActive={refreshData}
          />

        )}

      </main>

      {/* FOOTER NOTIFY STAMP */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xxs font-mono text-slate-600">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex gap-4">
            <span>SYS_VER: 1.0.42-STABLE</span>
            <span>VERTEXSHIELD AGENTIC INTEL • RUNNING ON GOOGLE CLOUD PLATFORM</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-sky-500" />
              SQLite Persistent Store
            </span>
            <span className="flex items-center gap-1 animate-pulse">
              <Cpu className="w-3.5 h-3.5 text-emerald-500" />
              Gemini Powered
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
