export interface ErrorPayload {
  error: string;
  stack?: string;
  componentStack?: string;
  filePath?: string | null;
}

export interface MetaInfo {
  componentStack?: string;
  filePath?: string;
}

export interface AnalysisResponse {
  rootCause: string;
  explanation: string;
  fix: string;
  code: string;
  affectedLines?: number[];
  relatedPatterns?: string[];
  confidence: number; // 0-1
  severity: "critical" | "high" | "medium" | "low";
  timestamp: string;
  context?: ContextSummary;
  reactPatterns?: string[];
}

export interface ContextSummary {
  fileCount: number;
  totalSize: number;
  depth: number;
  mainFile: string | null;
  dependencies: string[];
}

export interface AutoFixRequest {
  analysis: AnalysisResponse;
  filePath: string;
  autoDryRun?: boolean;
  createPR?: boolean;
  gitPlatform?: "github" | "gitlab";
  prConfig?: {
    token: string;
    owner?: string;
    repo?: string;
    projectId?: string;
    gitlabUrl?: string;
  };
}

export interface AutoFixResponse {
  fixApplied: boolean;
  dryRun: boolean;
  fixResult?: {
    success: boolean;
    backup: string | null;
    changes: Array<{
      type: "added" | "modified" | "deleted";
      line: number;
      content: string;
    }>;
  };
  gitResult?: {
    success: boolean;
    branchName?: string;
    error?: string;
  };
  prResult?: {
    success: boolean;
    id?: number | string;
    url?: string;
    message: string;
  };
  error: string | null;
  summary?: string;
}

export interface ErrorClassification {
  category: string;
  patterns: string[];
  severity: "critical" | "high" | "medium" | "low";
  timestamp: string;
}

export interface StoredError {
  id: string;
  error: string;
  filePath?: string;
  stack?: string;
  classification: ErrorClassification;
  analysis: {
    rootCause: string;
    confidence: number;
    severity: string;
    reactPatterns: string[];
  };
  autoFixApplied: boolean;
  fixConfidence: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsMetrics {
  totalErrors: number;
  analyzedErrors: number;
  fixedErrors: number;
  successRate: number | string;
  avgConfidence: number | string;
  errorsByCategory: Record<string, number>;
  lastUpdated?: string;
}

export interface AnalyticsReport {
  summary: {
    totalErrors: number;
    fixedErrors: number;
    fixSuccessRate: string;
    avgConfidence: string;
  };
  breakdown: {
    highConfidenceErrors: number;
    criticalErrors: number;
    fixedHighConfidenceErrors: number;
    errorsByCategory: Record<string, number>;
  };
  topPatterns: Array<{ pattern: string; count: number }>;
  recentErrors: StoredError[];
  generatedAt: string;
}
