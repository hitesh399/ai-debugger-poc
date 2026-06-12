import express from "express";
import bodyParser from "body-parser";
import path from "path";
import { analyzeError } from "./analyze.js";
import { executeAutoFix, summarizeAutoFixResult } from "./autoFixOrchestrator.js";
import {
  initializeAnalytics,
  storeError,
  updateErrorWithFix,
  updateMetrics,
  generateAnalyticsReport,
} from "./analyticsEngine.js";
import { createErrorSummary, classifyError } from "./errorClassifier.js";
import { metricsMiddleware, startMemoryMonitoring } from "./metricsCollector.js";
import { startDashboard } from "./dashboardServer.js";

const app = express();

// Enable CORS for all origins
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(bodyParser.json());
app.use(metricsMiddleware);

const projectRoot = path.resolve(process.cwd(), "..", "frontend");
const analyticsPath = initializeAnalytics(projectRoot);

// Start memory monitoring
startMemoryMonitoring(30000);

// Start analytics dashboard on port 3002
startDashboard(analyticsPath, 3002);

app.post("/analyze-error", async (req, res) => {
  try {
    const result = await analyzeError(req.body);

    // Store error in analytics
    const errorSummary = createErrorSummary(req.body, result);
    storeError(errorSummary, analyticsPath);

    // Update metrics
    updateMetrics(analyticsPath);

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Analysis failed" });
  }
});

/**
 * Auto-fix endpoint
 * POST /auto-fix
 * Body: { analysis, filePath, autoDryRun?, createPR?, gitPlatform?, prConfig? }
 */
app.post("/auto-fix", async (req, res) => {
  try {
    const { analysis, filePath, autoDryRun = true, createPR = false, gitPlatform, prConfig } = req.body;

    if (!analysis || !filePath) {
      return res.status(400).json({ error: "Missing analysis or filePath" });
    }

    const result = await executeAutoFix({
      analysis,
      filePath,
      projectRoot,
      autoDryRun,
      createPR,
      gitPlatform,
      prConfig,
    });

    // Update error with fix status
    if (result.fixApplied) {
      // Find matching error from recent errors
      const errorId = req.body.errorId; // Optional: pass from frontend
      if (errorId) {
        updateErrorWithFix(
          errorId,
          {
            applied: result.fixApplied,
            confidence: analysis.confidence,
            result: result.fixResult,
          },
          analyticsPath
        );
        updateMetrics(analyticsPath);
      }
    }

    res.json({
      ...result,
      summary: summarizeAutoFixResult(result),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Auto-fix failed" });
  }
});

/**
 * Analytics endpoints
 */

// GET /api/analytics/summary
app.get("/api/analytics/summary", (req, res) => {
  try {
    const report = generateAnalyticsReport(analyticsPath);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    analyticsPath,
  });
});

app.listen(3001, () => {
  console.log("🤖 AI Debugger running on http://localhost:3001");
  console.log("📊 Analytics Dashboard: http://localhost:3002");
});
