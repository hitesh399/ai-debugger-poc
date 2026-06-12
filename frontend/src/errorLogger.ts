import type { ErrorPayload, MetaInfo, AnalysisResponse, AutoFixRequest, AutoFixResponse } from "./types";
import { extractFilePath } from "./parseStack";
import { analyzeError as apiAnalyzeError, autoFixError as apiAutoFixError } from "./api";

export async function logError(error: Error, meta: MetaInfo = {}) {
  const filePath = extractFilePath(meta.componentStack);

  const payload: ErrorPayload = {
    error: error.message,
    stack: error.stack,
    componentStack: meta.componentStack,
    filePath,
  };

  console.log("🚀 Sending payload:", payload);

  try {
    const data: AnalysisResponse = (await apiAnalyzeError(payload)) as AnalysisResponse;
    console.log("🔥 AI Debug Result:", data);
    displayAnalysisResult(data);
    
    // Store globally for auto-fix access
    (window as any).__lastAnalysis = { data, filePath };
  } catch (err) {
    console.error("Logging failed:", err);
  }
}

/**
 * Trigger auto-fix for the last error
 * Can be called from console: window.__triggerAutoFix()
 */
export async function triggerAutoFix(options: Partial<AutoFixRequest> = {}) {
  const analysis = (window as any).__lastAnalysis?.data;
  const filePath = (window as any).__lastAnalysis?.filePath;

  if (!analysis || !filePath) {
    console.error("❌ No recent analysis to fix. Analyze an error first.");
    return;
  }

  console.log("🔧 Triggering auto-fix...");

  const request: AutoFixRequest = {
    analysis,
    filePath,
    autoDryRun: options.autoDryRun ?? true,
    createPR: options.createPR ?? false,
    gitPlatform: options.gitPlatform ?? "github",
    prConfig: options.prConfig,
  };

  try {
    const fixResult: AutoFixResponse = (await apiAutoFixError(request)) as AutoFixResponse;
    
    console.group("🔧 Auto-Fix Result");
    console.log("✅ Fixed Applied:", fixResult.fixApplied);
    if (fixResult.dryRun) {
      console.log("📝 DRY RUN - No files modified");
    }
    if (fixResult.fixResult?.changes) {
      console.log("Changes:");
      fixResult.fixResult.changes.forEach((change) => {
        console.log(`  ${change.type.toUpperCase()} Line ${change.line}`);
      });
    }
    if (fixResult.prResult?.success) {
      console.log(`✅ PR Created: ${fixResult.prResult.url}`);
    }
    if (fixResult.summary) {
      console.log(fixResult.summary);
    }
    console.groupEnd();

    return fixResult;
  } catch (err) {
    console.error("❌ Auto-fix failed:", err);
  }
}

/**
 * Display analysis result in a developer-friendly way
 */
function displayAnalysisResult(result: AnalysisResponse) {
  const confidenceEmoji = result.confidence > 0.8 ? "✅" : result.confidence > 0.6 ? "⚠️" : "❌";
  const severityColor: Record<string, string> = {
    critical: "🔴",
    high: "🟠",
    medium: "🟡",
    low: "🟢",
  };

  console.group("🤖 AI Debugger Analysis");
  console.log(`${severityColor[result.severity]} Severity: ${result.severity.toUpperCase()}`);
  console.log(`${confidenceEmoji} Confidence: ${(result.confidence * 100).toFixed(0)}%`);
  console.log("📌 Root Cause:", result.rootCause);
  console.log("📝 Explanation:", result.explanation);
  console.log("🔧 Fix:", result.fix);
  console.log("💻 Code:", result.code);
  if (result.affectedLines?.length) {
    console.log("📍 Affected Lines:", result.affectedLines);
  }
  if (result.relatedPatterns?.length) {
    console.log("🔗 Related Patterns:", result.relatedPatterns);
  }
  if (result.reactPatterns?.length) {
    console.log("⚛️ React Issues:", result.reactPatterns);
  }
  if (result.context) {
    console.log("📦 Context:", result.context);
  }
  console.log("\n💡 Tip: Call window.__triggerAutoFix() to apply the fix!");
  console.groupEnd();
}

// Expose globally for console access
(window as any).__triggerAutoFix = triggerAutoFix;
