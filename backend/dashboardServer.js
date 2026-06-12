/**
 * Dashboard server
 * Provides web UI for analytics and metrics visualization
 */

import express from "express";
import path from "path";
import {
  getAllErrors,
  getMetrics,
  generateAnalyticsReport,
  getErrorsByCategory,
  exportErrorsAsCSV,
} from "./analyticsEngine.js";
import {
  replayError,
  generateRegressionSuite,
  runRegressionSuite,
  findRegressions,
} from "./errorReplay.js";
import { globalMetrics } from "./metricsCollector.js";

export function createDashboardServer(analyticsPath) {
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

  // Serve static dashboard HTML
  app.use(express.static(path.join(import.meta.url, "../public")));
  app.use(express.json());

  /**
   * GET /api/dashboard - Main dashboard data
   */
  app.get("/api/dashboard", (req, res) => {
    try {
      const errors = getAllErrors(analyticsPath);
      const metrics = getMetrics(analyticsPath);
      const report = generateAnalyticsReport(analyticsPath);
      const performanceMetrics = globalMetrics.getSummary();

      res.json({
        metrics,
        report,
        performanceMetrics,
        dataPoints: errors.length,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/errors - List all errors
   */
  app.get("/api/errors", (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const category = req.query.category;
      const minConfidence = parseFloat(req.query.minConfidence) || 0;

      let errors = getAllErrors(analyticsPath);

      if (category) {
        errors = errors.filter((e) => e.classification?.category === category);
      }

      errors = errors.filter((e) => e.analysis.confidence >= minConfidence);

      res.json({
        total: errors.length,
        errors: errors.slice(-limit).reverse(),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/errors/:id - Get single error details
   */
  app.get("/api/errors/:id", (req, res) => {
    try {
      const errors = getAllErrors(analyticsPath);
      const error = errors.find((e) => e.id === req.params.id);

      if (!error) {
        return res.status(404).json({ error: "Error not found" });
      }

      res.json(error);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/errors/:id/replay - Replay an error
   */
  app.post("/api/errors/:id/replay", async (req, res) => {
    try {
      const result = await replayError(req.params.id, analyticsPath);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/errors/category/:category - Get errors by category
   */
  app.get("/api/errors/category/:category", (req, res) => {
    try {
      const errors = getErrorsByCategory(req.params.category, analyticsPath);
      const limit = parseInt(req.query.limit) || 50;

      res.json({
        category: req.params.category,
        total: errors.length,
        errors: errors.slice(-limit).reverse(),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/metrics - Get current metrics
   */
  app.get("/api/metrics", (req, res) => {
    try {
      res.json(globalMetrics.getSummary());
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/metrics/export - Export metrics
   */
  app.get("/api/metrics/export", (req, res) => {
    try {
      const data = globalMetrics.export();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/regression/suite - Generate regression test suite
   */
  app.post("/api/regression/suite", (req, res) => {
    try {
      const minConfidence = req.body.minConfidence || 0.8;
      const suite = generateRegressionSuite(analyticsPath, minConfidence);

      res.json(suite);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/regression/run - Run regression test suite
   */
  app.post("/api/regression/run", async (req, res) => {
    try {
      const { testSuite } = req.body;
      const results = await runRegressionSuite(testSuite);

      res.json(results);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/regressions - Find regressions
   */
  app.get("/api/regressions", (req, res) => {
    try {
      const regressions = findRegressions(analyticsPath);
      res.json(regressions);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/export/csv - Export errors as CSV
   */
  app.get("/api/export/csv", (req, res) => {
    try {
      const csv = exportErrorsAsCSV(analyticsPath);

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=errors.csv");
      res.send(csv);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * Health check
   */
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      analyticsPath,
    });
  });

  return app;
}

/**
 * Create and start dashboard server
 */
export function startDashboard(analyticsPath, port = 3002) {
  const app = createDashboardServer(analyticsPath);

  app.listen(port, () => {
    console.log(`📊 AI Debugger Dashboard running on http://localhost:${port}`);
    console.log(`   Analytics: http://localhost:${port}/api/dashboard`);
    console.log(`   Errors: http://localhost:${port}/api/errors`);
  });

  return app;
}

/**
 * HTML template for dashboard
 */
export const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Debugger Dashboard</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      padding: 20px;
    }
    .container { max-width: 1400px; margin: 0 auto; }
    h1 { margin-bottom: 30px; font-size: 32px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 20px;
    }
    .card h2 { font-size: 14px; color: #94a3b8; margin-bottom: 10px; text-transform: uppercase; }
    .card .value { font-size: 32px; font-weight: bold; color: #38bdf8; }
    .card .subtext { font-size: 12px; color: #64748b; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: #0f172a; padding: 12px; text-align: left; border-bottom: 1px solid #334155; }
    td { padding: 12px; border-bottom: 1px solid #1e293b; }
    tr:hover { background: #1e293b; }
    .status-critical { color: #ef4444; }
    .status-high { color: #f97316; }
    .status-medium { color: #eab308; }
    .status-low { color: #22c55e; }
    button {
      background: #0ea5e9;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }
    button:hover { background: #0284c7; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 AI Debugger Analytics Dashboard</h1>
    
    <div class="grid" id="dashboard"></div>
    
    <div class="card">
      <h2>Recent Errors</h2>
      <table id="errorsTable">
        <thead>
          <tr>
            <th>Error</th>
            <th>Category</th>
            <th>Severity</th>
            <th>Confidence</th>
            <th>Fixed</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
  </div>

  <script>
    async function loadDashboard() {
      try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        
        const dashboard = document.getElementById('dashboard');
        dashboard.innerHTML = \`
          <div class="card">
            <h2>Total Errors</h2>
            <div class="value">\${data.metrics.totalErrors}</div>
          </div>
          <div class="card">
            <h2>Fixed Errors</h2>
            <div class="value">\${data.metrics.fixedErrors}</div>
          </div>
          <div class="card">
            <h2>Fix Success Rate</h2>
            <div class="value">\${(data.metrics.successRate * 100).toFixed(1)}%</div>
          </div>
          <div class="card">
            <h2>Avg Confidence</h2>
            <div class="value">\${(data.metrics.avgConfidence * 100).toFixed(1)}%</div>
          </div>
        \`;

        // Load recent errors
        const errorsResponse = await fetch('/api/errors?limit=10');
        const errorsData = await errorsResponse.json();
        
        const tbody = document.querySelector('#errorsTable tbody');
        tbody.innerHTML = errorsData.errors.map(e => \`
          <tr>
            <td>\${e.error.slice(0, 50)}...</td>
            <td>\${e.classification?.category || 'unknown'}</td>
            <td class="status-\${e.classification?.severity || 'low'}">\${e.classification?.severity || 'low'}</td>
            <td>\${(e.analysis.confidence * 100).toFixed(0)}%</td>
            <td>\${e.autoFixApplied ? '✅' : '❌'}</td>
            <td>\${new Date(e.createdAt).toLocaleDateString()}</td>
          </tr>
        \`).join('');
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      }
    }

    loadDashboard();
    setInterval(loadDashboard, 30000); // Refresh every 30s
  </script>
</body>
</html>`;
