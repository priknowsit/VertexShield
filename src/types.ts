export interface AgentLog {
  id: string;
  agentName: 'Recon' | 'Intelligence' | 'Risk Analysis' | 'Research' | 'Report' | 'Reviewer';
  timestamp: string;
  message: string;
  type: 'info' | 'observation' | 'finding' | 'warning' | 'success';
}

export interface ReconProfile {
  detectedTechnologies: string[];
  dnsRecords: {
    a?: string[];
    mx?: string[];
    txt?: string[];
    ns?: string[];
  };
  headers: Record<string, string>;
  sslInfo?: {
    valid: boolean;
    issuer?: string;
    expiry?: string;
    strength?: string;
  };
}

export interface SecurityFinding {
  id: string;
  title: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  description: string;
  evidence: string;
  remediation: string;
}

export interface RiskAnalysis {
  businessImpact: string;
  likelihood: number; // 1-5
  impact: number;      // 1-5
  justification: string;
  threatActors?: string[];
}

export interface ReviewerVerification {
  isValidated: boolean;
  confidenceScore: number; // 0-100 %
  reviewerNotes: string;
  verificationDate: string;
}

export interface SecurityAssessment {
  id: string;
  target: string;
  status: 'checking' | 'completed' | 'failed';
  currentStep: 'recon' | 'intelligence' | 'risk_analysis' | 'research' | 'report' | 'reviewer' | 'done';
  timestamp: string;
  overallRiskScore: number; // 0-100 scale
  severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  
  // Detailed findings gathered per node
  reconProfile?: ReconProfile;
  threatFindings: SecurityFinding[];
  riskAssessment?: RiskAnalysis;
  executiveSummary?: string;
  detailedTechnicalNotes?: string;
  reviewerVerification?: ReviewerVerification;
  
  // Agentic execution streams
  logs: AgentLog[];
}

export interface DashboardStats {
  totalAssessments: number;
  averageRiskScore: number;
  criticalAssetsCount: number;
  threatFindingDistribution: Record<string, number>; // severity -> count
  recentAssessments: SecurityAssessment[];
}
