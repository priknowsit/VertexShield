import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, Shield, Eye, Network, BrainCircuit, Microscope, 
  FileText, CheckCircle2, ChevronRight, Play, Loader, RefreshCw 
} from 'lucide-react';
import { SecurityAssessment, AgentLog } from '../types.js';

interface AssessmentCenterProps {
  activeScan: SecurityAssessment | null;
  onLaunchScan: (target: string) => void;
  onRefreshActive: () => void;
}

export default function AssessmentCenter({ activeScan, onLaunchScan, onRefreshActive }: AssessmentCenterProps) {
  const [targetInput, setTargetInput] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the terminal logs console to the bottom when new logs append
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeScan?.logs?.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetInput.trim()) return;
    onLaunchScan(targetInput.trim());
    setTargetInput('');
  };

  // List of orchestrating agent nodes
  const agentNodes = [
    { key: 'recon', label: 'Recon Node', agentName: 'Recon', icon: Network, desc: 'Passive network mapping & technology profiling' },
    { key: 'intelligence', label: 'Intelligence Node', agentName: 'Intelligence', icon: Shield, desc: 'Global threat logs & CVE database correlation' },
    { key: 'risk_analysis', label: 'Risk Analysis Node', agentName: 'Risk Analysis', icon: BrainCircuit, desc: 'Severity rating & liability scoring calculators' },
    { key: 'research', label: 'Research Node', agentName: 'Research', icon: Microscope, desc: 'Heuristic pattern indexing & patch research' },
    { key: 'report', label: 'Report Node', agentName: 'Report', icon: FileText, desc: 'Executive resume and remediation summaries synthesis' },
    { key: 'reviewer', label: 'Reviewer Node', agentName: 'Reviewer', icon: CheckCircle2, desc: 'Fact-checking verification checking and sign-off' }
  ];

  // Helper to determine status for each node in the diagram
  const getNodeStatus = (nodeKey: string, scan: SecurityAssessment | null) => {
    if (!scan) return 'idle';
    if (scan.status === 'completed') return 'completed';
    if (scan.status === 'failed') return 'failed';

    const order = ['recon', 'intelligence', 'risk_analysis', 'research', 'report', 'reviewer'];
    const currentIdx = order.indexOf(scan.currentStep as string);
    const nodeIdx = order.indexOf(nodeKey);

    if (nodeIdx < currentIdx) return 'completed';
    if (nodeIdx === currentIdx) return 'active';
    return 'idle';
  };

  return (
    <div className="space-y-6 antialiased text-slate-200">
      
      {/* Search Bar / Launcher input */}
      <div className="bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-6 shadow-xl">
        <h2 className="text-xs font-semibold uppercase font-mono tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Play className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          Autonomous Threat Audit Launcher
        </h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-slate-500 font-mono text-sm select-none">https://</span>
            </div>
            <input
              type="text"
              placeholder="example.com, target-org-name, or core-cloud-host"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800/80 focus:border-sky-550 focus:outline-none focus:ring-1 focus:ring-sky-500/40 rounded-lg text-sm pl-[72px] pr-4 py-3 text-white font-mono placeholder:text-slate-700 transition-all shadow-inner"
              disabled={activeScan?.status === 'checking'}
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white rounded-lg text-sm font-semibold transition-all shadow-[0_0_15px_rgba(14,165,233,0.3)] hover:scale-[1.01] active:scale-98 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
            disabled={activeScan?.status === 'checking' || !targetInput.trim()}
          >
            {activeScan?.status === 'checking' ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Audit Running...
              </>
            ) : (
              <>
                Deploy Agents
              </>
            )}
          </button>
        </form>
        <p className="text-[11px] text-slate-500 mt-2.5 font-sans leading-normal">
          * platform remains strictly defensive. VertexShield queries global passive intelligence metrics, open technology matrices, public DNS records, and SSL parameters. No offensive hacking triggers are ever deployed.
        </p>
      </div>

      {activeScan && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Agent Orchestration Graph (5/12 columns) */}
          <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/80 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white tracking-tight">Agent Chain Graph</h2>
                {activeScan.status === 'checking' && (
                  <button 
                    onClick={onRefreshActive}
                    className="p-1 px-2.5 bg-[#02040a] hover:bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-sky-400 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Poll Now
                  </button>
                )}
              </div>
              <div className="text-slate-500 text-xs mb-6 font-sans">
                Evaluating asset vulnerability posture utilizing sequential nodes chaining data in standard format.
              </div>
            </div>

            {/* Orchestration flow chart */}
            <div className="space-y-4">
              {agentNodes.map((node, index) => {
                const status = getNodeStatus(node.key, activeScan);
                const IconComponent = node.icon;
                
                return (
                  <div key={node.key} className="relative">
                    {/* Link connector line */}
                    {index < agentNodes.length - 1 && (
                      <div className={`absolute left-6 top-10 w-0.5 h-8 -z-10 ${
                        status === 'completed' ? 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]' : 'bg-slate-800'
                      }`} />
                    )}

                    <div className={`flex items-start gap-4 p-3 rounded-lg border transition-all ${
                      status === 'active' 
                        ? 'bg-sky-950/15 border-sky-500/50 shadow-[0_0_15px_rgba(14,165,233,0.1)]' 
                        : status === 'completed'
                        ? 'bg-slate-900/20 border-slate-850'
                        : 'bg-slate-950/10 border-slate-900/80 filter saturate-50'
                    }`}>
                      
                      {/* Node Status Indicator Circle */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                        status === 'active'
                          ? 'bg-sky-500/10 border-sky-400 text-sky-400 animate-pulse'
                          : status === 'completed'
                          ? 'bg-sky-950/5 border-sky-950/30 text-sky-500'
                          : 'bg-slate-900/40 border-slate-800/80 text-slate-500'
                      }`}>
                        {status === 'active' ? (
                          <Loader className="w-4 h-4 animate-spin text-sky-400" />
                        ) : (
                          <IconComponent className="w-4 h-4" />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold tracking-tight ${status === 'active' ? 'text-white' : 'text-slate-300'}`}>
                            {node.label}
                          </span>
                          {status === 'completed' && (
                            <span className="text-[9px] font-mono text-sky-450 bg-sky-500/5 border border-sky-500/10 px-1 rounded uppercase font-bold">
                              PASS
                            </span>
                          )}
                          {status === 'active' && (
                            <span className="text-[9px] font-mono text-sky-400 bg-sky-450/10 px-1 rounded border border-sky-400/20 uppercase animate-pulse">
                              ANALYZING...
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-450 font-sans leading-normal">
                          {node.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Live Terminal Output Console (7/12 columns) */}
          <div className="lg:col-span-7 bg-[#010204] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col justify-between shadow-2xl h-[560px]">
            {/* Console Title Bar */}
            <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-mono font-semibold text-slate-300">VertexShield Security logs terminal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              </div>
            </div>

            {/* Console Log Stream Panel */}
            <div className="flex-1 overflow-y-auto p-5 font-mono text-xs leading-relaxed space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
              
              {/* Target info headers and prompt registers */}
              <div className="text-slate-500 border-b border-slate-900 pb-3">
                <span className="text-sky-400 font-bold"># START AUDIT COMMAND:</span> deploy --agents=all --asset="{activeScan.target}"<br />
                <span className="text-slate-650">---------------------------------------------------------</span><br />
                Target ID       : {activeScan.id}<br />
                Timestamp       : {new Date(activeScan.timestamp).toLocaleString()}<br />
                Fidelity Mode   : LangGraph Orchestrator Cascade
              </div>

              {/* Log messages */}
              {activeScan.logs.map((log) => {
                let colorClass = 'text-slate-350';
                let tagClass = 'border-slate-805 text-slate-450';
                
                if (log.type === 'info') {
                  colorClass = 'text-sky-305';
                  tagClass = 'bg-sky-505 bg-sky-500/5 text-sky-400 border-sky-500/10';
                } else if (log.type === 'success') {
                  colorClass = 'text-emerald-305';
                  tagClass = 'bg-emerald-505 bg-emerald-500/5 text-emerald-400 border-emerald-500/10';
                } else if (log.type === 'finding') {
                  colorClass = 'text-orange-305';
                  tagClass = 'bg-orange-505 bg-orange-500/5 text-orange-400 border-orange-500/10';
                } else if (log.type === 'observation') {
                  colorClass = 'text-pink-305';
                  tagClass = 'bg-pink-505 bg-pink-500/5 text-pink-400 border-pink-500/10';
                } else if (log.type === 'warning') {
                  colorClass = 'text-rose-300';
                  tagClass = 'bg-rose-505 bg-rose-500/5 text-rose-400 border-rose-500/10';
                }

                return (
                  <div key={log.id} className="space-y-1 slide-in flex items-start gap-2.5">
                    <span className="text-slate-600 shrink-0 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <div>
                      <span className={`inline-block mr-2 px-1 border rounded text-[10px] font-mono leading-none py-0.5 ${tagClass}`}>
                        {log.agentName}
                      </span>
                      <span className={colorClass}>{log.message}</span>
                    </div>
                  </div>
                );
              })}

              {/* Working active loading block inside shell console */}
              {activeScan.status === 'checking' && (
                <div className="flex items-center gap-2 text-sky-400 animate-pulse pt-2 border-t border-slate-900/60">
                  <Loader className="w-3.5 h-3.5 animate-spin text-sky-550" />
                  <span>Agent {activeScan.currentStep.toUpperCase()} is executing passive intelligence queries ...</span>
                </div>
              )}

              {activeScan.status === 'completed' && (
                <div className="text-emerald-400 font-bold border-t border-slate-900 pt-3">
                  ++ SYSTEM RUN COMPLETED SUCCESFULLY ++
                  <br />
                  <span className="text-slate-500 font-mono text-xs font-normal">
                    Assessed Score: {activeScan.overallRiskScore}/100 | Validation parameters signed. Reports are ready.
                  </span>
                </div>
              )}

              <div ref={terminalEndRef} />
            </div>

            {/* Console Status footer block */}
            <div className="bg-slate-900/90 border-t border-slate-800/80 px-4 py-3 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <div className="flex items-center gap-1">
                <span className="relative flex h-2 w-2 mr-1">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    activeScan.status === 'checking' ? 'bg-sky-400' : 'bg-emerald-400'
                  }`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    activeScan.status === 'checking' ? 'bg-sky-500' : 'bg-emerald-500'
                  }`} />
                </span>
                <span>STATUS: {activeScan.status.toUpperCase()} ({activeScan.currentStep.toUpperCase()})</span>
              </div>
              <div>
                Logs: {activeScan.logs.length} entries
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
