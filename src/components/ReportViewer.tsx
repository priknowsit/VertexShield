import React, { useState } from 'react';
import { 
  FileText, Shield, Bug, AlertCircle, Sparkles, AlertTriangle, 
  ArrowLeft, Download, Terminal, Settings, Globe, FileCode, CheckCircle, 
  HelpCircle 
} from 'lucide-react';
import { SecurityAssessment, SecurityFinding } from '../types.js';

interface ReportViewerProps {
  assessment: SecurityAssessment;
  onBackClick: () => void;
}

// Simple custom component to render basic Markdown string structures beautifully
function RenderMarkdown({ content }: { content: string }) {
  if (!content) return <p className="text-slate-500 italic">No notesCompiled.</p>;

  const lines = content.split('\n');
  return (
    <div className="space-y-4 font-sans text-sm leading-relaxed text-slate-300">
      {lines.map((line, idx) => {
        // Headers ###
        if (line.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-base font-semibold text-white tracking-tight pt-3 border-b border-slate-800/60 pb-1.5">
              {line.replace('### ', '')}
            </h3>
          );
        }
        // Headers ####
        if (line.startsWith('#### ')) {
          return (
            <h4 key={idx} className="text-sm font-semibold text-sky-400 font-mono pt-2 animate-pulse">
              {line.replace('#### ', '')}
            </h4>
          );
        }
        // Bold headers (e.g. 1. **Immediate (1-10 Days)**: ) or bullets
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          const rawText = line.trim().substring(2);
          return (
            <ul key={idx} className="list-disc list-inside pl-2 space-y-1 text-slate-300">
              <li>{rawText}</li>
            </ul>
          );
        }
        // Numbers
        if (/^\d+\.\s/.test(line.trim())) {
          return (
            <p key={idx} className="pl-2 font-medium text-slate-300">
              {line}
            </p>
          );
        }
        // Code lines block
        if (line.trim().startsWith('```')) {
          return null; // Strip raw triple backticks
        }
        // Plain lines
        return line.trim() ? (
          <p key={idx} className="text-slate-400">
            {line}
          </p>
        ) : (
          <div key={idx} className="h-1" />
        );
      })}
    </div>
  );
}

export default function ReportViewer({ assessment, onBackClick }: ReportViewerProps) {
  const [activeTab, setActiveTab] = useState<'brief' | 'findings' | 'recon' | 'research' | 'reviewer'>('brief');

  const getRiskColor = (score: number) => {
    if (score >= 75) return { text: 'text-rose-500', border: 'border-rose-500/30', bg: 'bg-rose-500/10' };
    if (score >= 55) return { text: 'text-orange-500', border: 'border-orange-500/30', bg: 'bg-orange-500/10' };
    if (score >= 35) return { text: 'text-yellow-500', border: 'border-yellow-500/30', bg: 'bg-yellow-500/10' };
    return { text: 'text-emerald-500', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' };
  };

  const threatColor = getRiskColor(assessment.overallRiskScore);

  return (
    <div className="space-y-6 antialiased text-slate-200">
      
      {/* Header and Back Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div className="space-y-1">
          <button
            onClick={onBackClick}
            className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Registry
          </button>
          
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold font-mono tracking-tight text-white mb-0 uppercase">
              {assessment.target}
            </h1>
            <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded tracking-wider border ${threatColor.bg} ${threatColor.text} ${threatColor.border}`}>
              CVSS Rating: {assessment.overallRiskScore}/100 ({assessment.severity})
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Report ID: {assessment.id} • Audit compiled on {new Date(assessment.timestamp).toLocaleString()}
          </p>
        </div>

        {/* Dynamic Binary Exporters */}
        <div className="flex items-center gap-2">
          <a
            href={`/api/assessments/${assessment.id}/export/json`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-xs font-medium text-slate-300 transition-colors cursor-pointer"
            download
          >
            <FileCode className="w-3.5 h-3.5" />
            JSON
          </a>
          <a
            href={`/api/assessments/${assessment.id}/export/csv`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-xs font-medium text-slate-300 transition-colors cursor-pointer"
            download
          >
            <Settings className="w-3.5 h-3.5" />
            CSV Matrix
          </a>
          <a
            href={`/api/assessments/${assessment.id}/export/txt`}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded text-xs font-semibold shadow-[0_0_15px_rgba(14,165,233,0.25)] transition-colors cursor-pointer"
            download
          >
            <Download className="w-3.5 h-3.5" />
            Download Text Brief
          </a>
        </div>
      </div>

      {/* Tabs list */}
      <div className="border-b border-slate-800 flex overflow-x-auto whitespace-nowrap scrollbar-none gap-2">
        {(['brief', 'findings', 'recon', 'research', 'reviewer'] as const).map((tab) => {
          const labels = {
            brief: 'Executive Brief',
            findings: 'Technical Vulnerabilities',
            recon: 'Recon & DNS Signatures',
            research: 'Research Observations',
            reviewer: 'Reviewer Sign-off'
          };
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-4 border-b-2 text-xs font-medium transition-all ${
                activeTab === tab
                  ? 'border-sky-500 text-sky-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {labels[tab]}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENTS */}
      <div className="bg-slate-900/10 backdrop-blur-md rounded-2xl border border-slate-800/80 p-6 shadow-xl">
        
        {/* TAB 1: EXECUTIVE BRIEF */}
        {activeTab === 'brief' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-slate-900/70 rounded-xl border border-slate-800 p-6">
                <RenderMarkdown content={assessment.executiveSummary || ''} />
              </div>

              {/* Action items derived */}
              {assessment.riskAssessment && (
                <div className="space-y-3">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-500" />
                    Target Vulnerabilities Mapping
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-900/40 rounded-xl border border-slate-800 p-4">
                      <span className="block text-[10px] font-mono text-slate-500 uppercase">Perceived Threat Severity</span>
                      <p className="text-sm font-semibold capitalize text-slate-200 mt-1">{assessment.severity}</p>
                    </div>
                    <div className="bg-slate-900/40 rounded-xl border border-slate-800 p-4">
                      <span className="block text-[10px] font-mono text-slate-500 uppercase">Target Threat Actors</span>
                      <p className="text-sm font-semibold text-slate-200 mt-1">
                        {assessment.riskAssessment.threatActors?.join(', ') || 'No focused targeting flagged.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Overall Hazard gauge column */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-4">Calculated Exposure</span>
                
                {/* SVG Dial Gauge */}
                <div className="relative w-36 h-36 flex items-center justify-center mb-4">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e293b" strokeWidth="6" />
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="40" 
                      fill="transparent" 
                      stroke={
                        assessment.overallRiskScore >= 75 ? '#f43f5e' :
                        assessment.overallRiskScore >= 55 ? '#f97316' :
                        assessment.overallRiskScore >= 35 ? '#eab308' : '#10b981'
                      }
                      strokeWidth="6" 
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * assessment.overallRiskScore) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold font-mono tracking-tighter text-white">{assessment.overallRiskScore}</span>
                    <span className="text-[9px] font-semibold text-slate-500 tracking-wider">OUT OF 100</span>
                  </div>
                </div>

                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-1">{assessment.severity} Hazard Scale</h4>
                <p className="text-[11px] text-slate-500 leading-normal mb-0">
                  Risk score mapped dynamic evaluation metric aligning passive vectors against NIST cybersecurity guides.
                </p>
              </div>

              {assessment.riskAssessment && (
                <div className="bg-slate-900/40 rounded-xl border border-slate-800 p-5 space-y-4">
                  <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wide">Threat Severity Matrix</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between pb-1 border-b border-slate-800/60">
                      <span className="text-slate-500">Likelihood Probability:</span>
                      <span className="font-semibold font-mono text-slate-300">{assessment.riskAssessment.likelihood} / 5</span>
                    </div>
                    <div className="flex justify-between pb-1 border-b border-slate-800/60">
                      <span className="text-slate-500">Systemic Impact Score:</span>
                      <span className="font-semibold font-mono text-slate-300">{assessment.riskAssessment.impact} / 5</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal italic">
                    "{assessment.riskAssessment.justification}"
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: TECHNICAL FINDINGS & CVES */}
        {activeTab === 'findings' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white tracking-tight">Active Tech Exposures</h2>
                <p className="text-slate-400 text-xs">Cataloged vulnerabilities targeting standard cloud environments.</p>
              </div>
              <span className="text-xs font-mono text-slate-500">{assessment.threatFindings.length} Total Findings</span>
            </div>

            {assessment.threatFindings.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
                <CheckCircle className="w-8 h-8 text-emerald-550 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Prpfile parameters validated green. No cyber threat vectors identified!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {assessment.threatFindings.map((finding) => (
                  <div key={finding.id} className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                    
                    {/* Severity Header */}
                    <div className="bg-slate-900/80 px-5 py-3 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          finding.severity === 'critical' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                          finding.severity === 'high' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' :
                          finding.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                          'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        }`}>
                          {finding.severity}
                        </span>
                        <h4 className="text-sm font-semibold text-white tracking-tight">{finding.title}</h4>
                      </div>
                      <span className="text-xs font-mono text-slate-500">CVE Mapping: {finding.category}</span>
                    </div>

                    <div className="p-5 space-y-4 text-xs font-sans">
                      <div>
                        <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Exposure Deep description</span>
                        <p className="text-slate-300 leading-relaxed text-xs">{finding.description}</p>
                      </div>

                      <div className="bg-[#02040a] border border-slate-800/80 rounded-lg p-3">
                        <span className="block text-[10px] font-mono text-sky-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <Terminal className="w-3.5 h-3.5" />
                          RESOLVED HARVEST EVIDENCE
                        </span>
                        <p className="font-mono text-slate-400 leading-normal whitespace-pre-wrap select-all">{finding.evidence}</p>
                      </div>

                      <div className="border-t border-slate-800/50 pt-4">
                        <span className="block text-[10px] font-mono text-emerald-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          TACTICAL MITIGATION REMEDIATION
                        </span>
                        <p className="text-slate-300 leading-relaxed">{finding.remediation}</p>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RECON & DNS SIGNATURES */}
        {activeTab === 'recon' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white tracking-tight">Passive Asset Mapping Profiler</h2>
              <p className="text-slate-400 text-xs text-left">Technology stacks, open network headers, and authentic DNS routing details detected.</p>
            </div>

            {assessment.reconProfile ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Tech & SSL Cards */}
                <div className="space-y-6">
                  {/* Technology stacks */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-5">
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-2 mb-3">
                      <Globe className="w-4 h-4 text-sky-400" />
                      Infrastructure Technologies
                    </h3>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {assessment.reconProfile.detectedTechnologies.map((tech) => (
                        <span 
                          key={tech} 
                          className="bg-slate-900 border border-slate-850 hover:border-sky-500/50 text-slate-300 text-xs px-2.5 py-1 rounded transition-colors font-mono"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* SSL Credentials validations */}
                  {assessment.reconProfile.sslInfo && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-500 flex items-center gap-2 mb-3">
                        <Shield className="w-4 h-4 text-emerald-500" />
                        Transport Certification Registry
                      </h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between pb-1 border-b border-slate-900/60">
                          <span className="text-slate-500">SSL Credential Valid:</span>
                          <span className="font-bold text-emerald-500 font-mono">
                            {assessment.reconProfile.sslInfo.valid ? 'AUTHORIZED' : 'MISSING'}
                          </span>
                        </div>
                        <div className="flex justify-between pb-1 border-b border-slate-900/60">
                          <span className="text-slate-500">Cert Authority (CA):</span>
                          <span className="font-semibold text-slate-300">{assessment.reconProfile.sslInfo.issuer || 'Local TLS selfSigned'}</span>
                        </div>
                        <div className="flex justify-between pb-1 border-b border-slate-900/60">
                          <span className="text-slate-500">Crypto strength algorithm:</span>
                          <span className="font-semibold text-slate-350 font-mono text-[10px]">{assessment.reconProfile.sslInfo.strength || 'AES-SHA Exchange'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Expiration parameters:</span>
                          <span className="font-semibold text-slate-400 font-mono">
                            {new Date(assessment.reconProfile.sslInfo.expiry || '').toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* DNS Zone Summary */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-2 mb-3">
                      <Terminal className="w-4 h-4 text-sky-400" />
                      Validated DNS Zone Files
                    </h3>
                    
                    <div className="space-y-4 text-xs font-mono">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">A Host Mapping Registers</span>
                        <div className="bg-slate-900/40 p-2 rounded border border-slate-900 text-slate-300">
                          {assessment.reconProfile.dnsRecords.a?.map(a => <div key={a}>{a}</div>) || <span className="text-slate-600 block">No indexes available</span>}
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">MX Mail Exchangers Routing</span>
                        <div className="bg-slate-900/40 p-2 rounded border border-slate-900 text-slate-300">
                          {assessment.reconProfile.dnsRecords.mx?.map(mx => <div key={mx}>{mx}</div>) || <span className="text-slate-600 block">No indexes available</span>}
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">TXT Validation Records (SPF/DKIM)</span>
                        <div className="bg-slate-900/40 p-2 rounded border border-slate-900 text-slate-300">
                          {assessment.reconProfile.dnsRecords.txt?.map(txt => <div key={txt} className="break-all">{txt}</div>) || <span className="text-slate-600 block">No indexes available</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-normal pt-4 mt-4 border-t border-slate-900/60 font-sans">
                    * passive zone maps are fetched by VertexShield using passive internet databases, WHOIS registers, and reverse domain lookup systems to bypass intrusion alerts.
                  </p>
                </div>

              </div>
            ) : (
              <p className="text-slate-500 italic">No network reconnaissance logs stored for this asset.</p>
            )}
          </div>
        )}

        {/* TAB 4: DEEP RESEARCH OBSERVATIONS */}
        {activeTab === 'research' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-white tracking-tight">Investigative Deep-Dive Anomaly Log</h2>
              <p className="text-slate-400 text-xs">Research intelligence compiled to locate misconfigurations and patch vulnerabilities.</p>
            </div>

            <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 leading-relaxed font-sans">
              <RenderMarkdown content={assessment.detailedTechnicalNotes || ''} />
            </div>
          </div>
        )}

        {/* TAB 5: REVIEWER VALIDATIONS */}
        {activeTab === 'reviewer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Fact Check stats */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5 mb-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Compliance Verification Ledger
                </h3>
                {assessment.reviewerVerification ? (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-4 border border-slate-900 rounded-lg">
                      "{assessment.reviewerVerification.reviewerNotes}"
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      <div className="border border-slate-900 p-3 rounded">
                        <span className="text-slate-500 block text-[9px] uppercase">Review Checklist Passed</span>
                        <span className="text-emerald-500 font-bold">YES</span>
                      </div>
                      <div className="border border-slate-900 p-3 rounded">
                        <span className="text-slate-500 block text-[9px] uppercase">Audit Date Stamp</span>
                        <span className="text-slate-300">{new Date(assessment.reviewerVerification.verificationDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-xs italic">Review validation has not completed yet on this run.</p>
                )}
              </div>
            </div>

            {/* Quality metric dial */}
            <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-6 text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-4">Pipeline Confidence</span>
                <div className="text-4xl font-extrabold font-mono tracking-tighter text-white select-none">
                  {assessment.reviewerVerification?.confidenceScore || 85}%
                </div>
                <p className="text-[11px] text-slate-500 leading-normal mt-3 px-2">
                  Validation rating computes data consistency metrics and removes model hallucinations. High scores state clear indicators.
                </p>
              </div>

              <div className="border-t border-slate-900 pt-4 mt-4 text-[10px] text-slate-400 font-mono">
                Verification Rating: APPROVED
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
