import React from 'react';
import { Shield, AlertTriangle, Activity, Database, CheckCircle2, Trash2, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { SecurityAssessment, DashboardStats } from '../types.js';

interface DashboardProps {
  stats: DashboardStats;
  onSelectAssessment: (id: string) => void;
  onNewScanClick: () => void;
  onDeleteAssessment: (id: string, e: React.MouseEvent) => void;
}

export default function Dashboard({ stats, onSelectAssessment, onNewScanClick, onDeleteAssessment }: DashboardProps) {
  // Map distribution data for Recharts
  const chartData = [
    { name: 'Critical', count: stats.threatFindingDistribution.critical || 0, color: '#f43f5e' },
    { name: 'High', count: stats.threatFindingDistribution.high || 0, color: '#f97316' },
    { name: 'Medium', count: stats.threatFindingDistribution.medium || 0, color: '#eab308' },
    { name: 'Low', count: stats.threatFindingDistribution.low || 0, color: '#0ea5e9' },
    { name: 'Normal', count: stats.threatFindingDistribution.informational || 0, color: '#10b981' },
  ];

  const getRiskLabel = (score: number) => {
    if (score >= 75) return { label: 'CRITICAL', color: 'text-rose-500' };
    if (score >= 55) return { label: 'HIGH', color: 'text-orange-500' };
    if (score >= 35) return { label: 'MEDIUM', color: 'text-yellow-500' };
    return { label: 'LOW', color: 'text-emerald-500' };
  };

  return (
    <div className="space-y-6 antialiased font-sans text-slate-200">
      
      {/* Platform Intro Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950/60 backdrop-blur-md border border-slate-800/80 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 h-full w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/10 border border-sky-500/25 rounded-full text-sky-450 text-xs font-mono font-medium tracking-wide mb-4">
            <Shield className="w-3.5 h-3.5 animate-pulse" />
            AGENTIC ACTIVE THREAT INTELLIGENCE
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight leading-none mb-3 bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            VertexShield Command Center
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Autonomous multi-agent orchestration evaluating external perimeter vulnerabilities, consolidating open DNS/host technologies, generating CVSS-aligned risk metrics and executive remediation timelines using Google Cloud Vertex AI standard.
          </p>
          <button
            onClick={onNewScanClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white rounded-lg text-sm font-semibold transition-all shadow-[0_0_20px_rgba(2,132,199,0.3)] hover:scale-[1.02]"
          >
            Launch New Client Assessment
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Aggregate Metric Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-5 shadow-sm hover:border-slate-700/80 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-500 font-medium uppercase tracking-wider">Total Scanned Assets</span>
            <Database className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">{stats.totalAssessments}</span>
            <span className="text-xs text-slate-650">records</span>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-5 shadow-sm hover:border-slate-705/80 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-500 font-medium uppercase tracking-wider">Average Threat Score</span>
            <div className={`w-2.5 h-2.5 rounded-full ${stats.averageRiskScore >= 50 ? 'bg-orange-500' : 'bg-emerald-500 animate-pulse'}`} />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">{stats.averageRiskScore}</span>
            <span className="text-xs text-slate-605">/ 100</span>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-5 shadow-sm hover:border-slate-705/80 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-500 font-medium uppercase tracking-wider">Critical Exposure Points</span>
            <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-rose-500">{stats.criticalAssetsCount}</span>
            <span className="text-xs text-slate-605">active alerts</span>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-5 shadow-sm hover:border-slate-705/80 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-550 font-medium uppercase tracking-wider text-slate-500">Security Alignment</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">99.8%</span>
            <span className="text-xs text-emerald-500">Operational</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Visuals and Recent Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Visual Charts Card (5/12 Columns) */}
        <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white tracking-tight mb-1 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-sky-400" />
              Perimeter Security Severity Spectrum
            </h2>
            <p className="text-slate-500 text-xs leading-normal mb-6">
              Normalized distribution of exposures categorized in international threat repositories.
            </p>
          </div>

          <div className="w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(51, 65, 85, 0.15)' }}
                  contentStyle={{ backgroundColor: '#02040a', borderColor: '#334155', borderRadius: '8px', color: '#cbd5e1', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-4 mt-4 text-center">
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase">Threat Level</span>
              <span className="text-xs font-semibold text-white">Moderate</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase">Vulnerability Ratio</span>
              <span className="text-xs font-semibold text-white">{stats.totalAssessments > 0 ? (stats.criticalAssetsCount / stats.totalAssessments).toFixed(1) : 0} / asset</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase">Standards</span>
              <span className="text-xs font-semibold text-emerald-500">ISO-Aligned</span>
            </div>
          </div>
        </div>

        {/* Recent Assets Explorer Table (7/12 Columns) */}
        <div className="lg:col-span-7 bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white tracking-tight">Perimeter Audit Registry</h2>
              <p className="text-slate-500 text-xs">Recently captured public threat records and scanner timelines.</p>
            </div>
            <button
              onClick={onNewScanClick}
              className="text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors cursor-pointer"
            >
              Scan New Asset
            </button>
          </div>

          <div className="overflow-x-auto">
            {stats.recentAssessments.length === 0 ? (
              <div className="border border-dashed border-slate-800 rounded-lg p-10 text-center">
                <Shield className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No historical assessments discovered in the database.</p>
                <button
                  onClick={onNewScanClick}
                  className="mt-3 text-xs text-sky-400 hover:text-sky-300"
                >
                  Create your first security audit
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-800/80 text-slate-500 uppercase font-mono tracking-wider font-semibold">
                    <th className="py-2.5">Asset Target</th>
                    <th className="py-2.5">Risk Rating</th>
                    <th className="py-2.5">Pipeline Status</th>
                    <th className="py-2.5">Executed</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 font-sans">
                  {stats.recentAssessments.map((item) => {
                    const rInfo = getRiskLabel(item.overallRiskScore);
                    return (
                      <tr 
                        key={item.id} 
                        className="hover:bg-slate-950/40 transition-colors group"
                      >
                        <td className="py-3 font-medium text-slate-200">
                          <button
                            onClick={() => onSelectAssessment(item.id)}
                            className="font-mono font-medium text-slate-300 hover:text-sky-400 text-left cursor-pointer break-all transition-colors"
                          >
                            {item.target}
                          </button>
                        </td>
                        <td className="py-3">
                          {item.status === 'checking' ? (
                            <span className="text-slate-500 font-mono italic">Evaluating...</span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-white font-bold">{item.overallRiskScore}</span>
                              <span className={`text-[10px] uppercase font-bold tracking-tight px-1.5 py-0.5 rounded ${
                                item.severity === 'critical' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                                item.severity === 'high' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' :
                                item.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                                'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                              }`}>
                                {item.severity}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3">
                          {item.status === 'checking' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-sky-400 font-medium font-mono">
                              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                              Scanning ({item.currentStep})
                            </span>
                          ) : item.status === 'completed' ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-450 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-rose-500 font-medium">
                              Failed
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-slate-500 font-mono">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => onSelectAssessment(item.id)}
                              className="px-2.5 py-1 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-sky-400 text-slate-300 rounded font-medium text-[11px] transition-colors"
                            >
                              Details
                            </button>
                            <button
                              onClick={(e) => onDeleteAssessment(item.id, e)}
                              className="p-1 text-slate-600 hover:text-rose-500 hover:bg-rose-500/5 rounded transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
