import { useState } from "react";
import { triggerAutoFix } from "./errorLogger";
import { analytics } from "./analyticsClient";

/**
 * Test page to generate errors for tracking
 * Demonstrates the full flow: error → analysis → auto-fix → analytics
 */
export function TestPage() {
  const [lastAnalysis, setLastAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Error 1: Null reference error
  const triggerNullError = () => {
    console.log("🔴 Triggering NULL REFERENCE error...");
    const data: any = undefined;
    data.name; // Will trigger error
  };

  // Error 2: Type error - calling non-function
  const triggerTypeError = () => {
    console.log("🔴 Triggering TYPE error...");
    const value = "hello";
    (value as any).forEach((x: any) => console.log(x));
  };

  // Error 3: Array index out of bounds
  const triggerArrayError = () => {
    console.log("🔴 Triggering ARRAY error...");
    const arr: string[] = ["a", "b"];
    const item = arr[10];
    item.toUpperCase(); // Will trigger error
  };

  // Error 4: Cannot read property
  const triggerPropertyError = () => {
    console.log("🔴 Triggering PROPERTY error...");
    const obj: any = { foo: undefined };
    obj.foo.bar; // Will trigger error
  };

  // Error 5: Async error
  const triggerAsyncError = async () => {
    console.log("🔴 Triggering ASYNC error...");
    throw new Error("Async operation failed");
  };

  // Error 6: React hook error (simulated)
  const triggerHookError = () => {
    console.log("🔴 Triggering REACT HOOK error...");
    // Simulate missing dependency in useEffect
    const msg = "This would cause stale closure in useEffect";
    throw new Error(`Hook violation: ${msg}`);
  };

  // Trigger auto-fix on last error
  const handleAutoFix = async () => {
    setLoading(true);
    try {
      await triggerAutoFix({ autoDryRun: true });
    } finally {
      setLoading(false);
    }
  };

  // View analytics
  const handleViewAnalytics = () => {
    analytics.openDashboard();
  };

  // Get stats
  const handleStats = async () => {
    setLoading(true);
    try {
      const stats = await analytics.stats();
      setLastAnalysis(stats);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>🧪 AI Debugger Test Suite</h1>
        <p style={styles.subtitle}>Generate errors to test the full tracking pipeline</p>
      </div>

      <div style={styles.section}>
        <h2>📋 Generate Test Errors</h2>
        <p style={styles.description}>Click any button to trigger an error and watch it flow through:</p>
        <p style={styles.flow}>Error Capture → Analysis → Auto-Fix → Analytics</p>

        <div style={styles.grid}>
          <button onClick={triggerNullError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 Null Reference
          </button>
          <button onClick={triggerTypeError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 Type Error
          </button>
          <button onClick={triggerArrayError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 Array Error
          </button>
          <button onClick={triggerPropertyError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 Property Error
          </button>
          <button onClick={triggerAsyncError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 Async Error
          </button>
          <button onClick={triggerHookError} style={{ ...styles.button, ...styles.buttonRed }}>
            🔴 React Hook Error
          </button>
        </div>
      </div>

      <div style={styles.section}>
        <h2>🔧 Actions</h2>
        <div style={styles.actionGrid}>
          <button
            onClick={handleAutoFix}
            disabled={loading}
            style={{ ...styles.button, ...styles.buttonBlue }}
          >
            ⚙️ {loading ? "Processing..." : "Trigger Auto-Fix"}
          </button>
          <button
            onClick={handleStats}
            disabled={loading}
            style={{ ...styles.button, ...styles.buttonBlue }}
          >
            📊 {loading ? "Loading..." : "Get Stats"}
          </button>
          <button
            onClick={handleViewAnalytics}
            style={{ ...styles.button, ...styles.buttonGreen }}
          >
            📈 View Dashboard
          </button>
        </div>
      </div>

      {lastAnalysis && (
        <div style={styles.section}>
          <h2>📊 Analytics Stats</h2>
          <div style={styles.statsBox}>
            <div style={styles.statRow}>
              <span>Total Errors:</span>
              <strong>{lastAnalysis.metrics?.totalErrors || 0}</strong>
            </div>
            <div style={styles.statRow}>
              <span>Fixed Errors:</span>
              <strong>{lastAnalysis.metrics?.fixedErrors || 0}</strong>
            </div>
            <div style={styles.statRow}>
              <span>Success Rate:</span>
              <strong>
                {lastAnalysis.metrics?.successRate
                  ? (lastAnalysis.metrics.successRate * 100).toFixed(1)
                  : 0}
                %
              </strong>
            </div>
            <div style={styles.statRow}>
              <span>Avg Confidence:</span>
              <strong>
                {lastAnalysis.metrics?.avgConfidence
                  ? (lastAnalysis.metrics.avgConfidence * 100).toFixed(1)
                  : 0}
                %
              </strong>
            </div>
          </div>
        </div>
      )}

      <div style={styles.section}>
        <h2>📖 How It Works</h2>
        <ol style={styles.steps}>
          <li>
            <strong>Error Capture:</strong> Click a button above to trigger an error
          </li>
          <li>
            <strong>Frontend Detection:</strong> Error caught by ErrorBoundary + global error handlers
          </li>
          <li>
            <strong>API Send:</strong> Error sent to http://localhost:3001/analyze-error
          </li>
          <li>
            <strong>Backend Analysis:</strong>
            <ul>
              <li>Extract stack trace</li>
              <li>Load related source files</li>
              <li>Detect React patterns</li>
              <li>Call LLM (OpenAI) for analysis</li>
              <li>Calculate confidence score</li>
            </ul>
          </li>
          <li>
            <strong>Auto-Fix:</strong> View suggested fix in console
          </li>
          <li>
            <strong>Analytics Storage:</strong> Error stored in .ai-debugger-analytics/errors.json
          </li>
          <li>
            <strong>Dashboard:</strong> View all errors at http://localhost:3002
          </li>
        </ol>
      </div>

      <div style={styles.section}>
        <h2>🖥️ Console Output to Watch</h2>
        <div style={styles.console}>
          <code>
            <div>🚀 Sending payload: {"{ error: '...', stack: '...' }"}</div>
            <div>🔥 AI Debug Result: {"{ confidence: 0.92, fix: '...' }"}</div>
            <div>🔧 Auto-Fix Result: {"{ fixApplied: true, dryRun: true }"}</div>
            <div style={{ marginTop: "10px", fontSize: "12px", opacity: 0.7 }}>
              Open browser DevTools (F12) to see these messages in Console tab
            </div>
          </code>
        </div>
      </div>

      <div style={styles.section}>
        <h2>🔗 Quick Links</h2>
        <div style={styles.linkGrid}>
          <a href="http://localhost:3001/health" target="_blank" rel="noopener noreferrer">
            ✅ Main API Health
          </a>
          <a href="http://localhost:3002/api/health" target="_blank" rel="noopener noreferrer">
            ✅ Analytics API Health
          </a>
          <a href="http://localhost:3002" target="_blank" rel="noopener noreferrer">
            📊 Analytics Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    color: "#333",
    backgroundColor: "#f8f9fa",
    minHeight: "100vh",
  } as React.CSSProperties,

  header: {
    textAlign: "center" as const,
    marginBottom: "40px",
    borderBottom: "3px solid #007bff",
    paddingBottom: "20px",
  } as React.CSSProperties,

  subtitle: {
    fontSize: "16px",
    color: "#666",
    marginTop: "10px",
  } as React.CSSProperties,

  section: {
    backgroundColor: "white",
    borderRadius: "8px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  } as React.CSSProperties,

  description: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "8px",
  } as React.CSSProperties,

  flow: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: "16px",
    padding: "8px 12px",
    backgroundColor: "#e7f3ff",
    borderRadius: "4px",
  } as React.CSSProperties,

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "12px",
  } as React.CSSProperties,

  actionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  } as React.CSSProperties,

  button: {
    padding: "12px 16px",
    fontSize: "14px",
    fontWeight: "bold",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  } as React.CSSProperties,

  buttonRed: {
    backgroundColor: "#dc3545",
    color: "white",
    "&:hover": { backgroundColor: "#c82333" },
  } as React.CSSProperties,

  buttonBlue: {
    backgroundColor: "#007bff",
    color: "white",
  } as React.CSSProperties,

  buttonGreen: {
    backgroundColor: "#28a745",
    color: "white",
  } as React.CSSProperties,

  statsBox: {
    backgroundColor: "#f8f9fa",
    padding: "16px",
    borderRadius: "6px",
    border: "1px solid #dee2e6",
  } as React.CSSProperties,

  statRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    borderBottom: "1px solid #dee2e6",
  } as React.CSSProperties,

  steps: {
    lineHeight: "1.8",
    fontSize: "14px",
  } as React.CSSProperties,

  console: {
    backgroundColor: "#1e1e1e",
    color: "#d4d4d4",
    padding: "16px",
    borderRadius: "6px",
    fontFamily: "'Courier New', monospace",
    fontSize: "12px",
    overflowX: "auto",
    lineHeight: "1.6",
  } as React.CSSProperties,

  linkGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px",
  } as React.CSSProperties,
};
