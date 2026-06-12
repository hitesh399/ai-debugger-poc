/**
 * Analytics engine
 * Tracks error analysis accuracy and fix success rates
 */

import fs from "fs";
import path from "path";

const ANALYTICS_DIR = ".ai-debugger-analytics";
const ERRORS_DB = "errors.json";
const METRICS_DB = "metrics.json";

/**
 * Initialize analytics system
 */
export function initializeAnalytics(projectRoot) {
  const analyticsPath = path.join(projectRoot, ANALYTICS_DIR);

  if (!fs.existsSync(analyticsPath)) {
    fs.mkdirSync(analyticsPath, { recursive: true });
  }

  // Initialize empty databases if needed
  const errorsPath = path.join(analyticsPath, ERRORS_DB);
  if (!fs.existsSync(errorsPath)) {
    fs.writeFileSync(errorsPath, JSON.stringify({ errors: [] }, null, 2));
  }

  const metricsPath = path.join(analyticsPath, METRICS_DB);
  if (!fs.existsSync(metricsPath)) {
    fs.writeFileSync(
      metricsPath,
      JSON.stringify(
        {
          metrics: {
            totalErrors: 0,
            analyzedErrors: 0,
            fixedErrors: 0,
            successRate: 0,
            avgConfidence: 0,
            errorsByCategory: {},
          },
        },
        null,
        2
      )
    );
  }

  return analyticsPath;
}

/**
 * Store error in analytics database
 */
export function storeError(errorSummary, analyticsPath) {
  try {
    const errorsPath = path.join(analyticsPath, ERRORS_DB);
    const data = JSON.parse(fs.readFileSync(errorsPath, "utf-8"));

    data.errors.push({
      ...errorSummary,
      analyzedAt: new Date().toISOString(),
    });

    // Keep only last 1000 errors
    if (data.errors.length > 1000) {
      data.errors = data.errors.slice(-1000);
    }

    fs.writeFileSync(errorsPath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error("❌ Failed to store error:", err.message);
    return false;
  }
}

/**
 * Update error with fix status
 */
export function updateErrorWithFix(errorId, fixData, analyticsPath) {
  try {
    const errorsPath = path.join(analyticsPath, ERRORS_DB);
    const data = JSON.parse(fs.readFileSync(errorsPath, "utf-8"));

    const error = data.errors.find((e) => e.id === errorId);
    if (!error) return false;

    error.autoFixApplied = fixData.applied;
    error.fixConfidence = fixData.confidence;
    error.fixAppliedAt = new Date().toISOString();
    error.fixResult = fixData.result;

    fs.writeFileSync(errorsPath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error("❌ Failed to update error:", err.message);
    return false;
  }
}

/**
 * Calculate and update metrics
 */
export function updateMetrics(analyticsPath) {
  try {
    const errorsPath = path.join(analyticsPath, ERRORS_DB);
    const metricsPath = path.join(analyticsPath, METRICS_DB);

    const errors = JSON.parse(fs.readFileSync(errorsPath, "utf-8")).errors;

    const totalErrors = errors.length;
    const fixedErrors = errors.filter((e) => e.autoFixApplied).length;
    const avgConfidence =
      errors.reduce((sum, e) => sum + (e.analysis.confidence || 0), 0) / totalErrors || 0;

    // Group by category
    const errorsByCategory = {};
    errors.forEach((e) => {
      const cat = e.classification?.category || "unknown";
      errorsByCategory[cat] = (errorsByCategory[cat] || 0) + 1;
    });

    const metrics = {
      metrics: {
        totalErrors,
        analyzedErrors: totalErrors,
        fixedErrors,
        successRate: totalErrors > 0 ? (fixedErrors / totalErrors).toFixed(2) : 0,
        avgConfidence: avgConfidence.toFixed(2),
        errorsByCategory,
        lastUpdated: new Date().toISOString(),
      },
    };

    fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 2));
    return metrics.metrics;
  } catch (err) {
    console.error("❌ Failed to update metrics:", err.message);
    return null;
  }
}

/**
 * Get all errors
 */
export function getAllErrors(analyticsPath) {
  try {
    const errorsPath = path.join(analyticsPath, ERRORS_DB);
    const data = JSON.parse(fs.readFileSync(errorsPath, "utf-8"));
    return data.errors || [];
  } catch (err) {
    console.error("❌ Failed to get errors:", err.message);
    return [];
  }
}

/**
 * Get errors by category
 */
export function getErrorsByCategory(category, analyticsPath) {
  const errors = getAllErrors(analyticsPath);
  return errors.filter((e) => e.classification?.category === category);
}

/**
 * Get metrics
 */
export function getMetrics(analyticsPath) {
  try {
    const metricsPath = path.join(analyticsPath, METRICS_DB);
    const data = JSON.parse(fs.readFileSync(metricsPath, "utf-8"));
    return data.metrics;
  } catch (err) {
    console.error("❌ Failed to get metrics:", err.message);
    return null;
  }
}

/**
 * Generate analytics report
 */
export function generateAnalyticsReport(analyticsPath) {
  const errors = getAllErrors(analyticsPath);
  const metrics = getMetrics(analyticsPath);

  if (!metrics) return null;

  const highConfidenceErrors = errors.filter((e) => e.analysis.confidence >= 0.8).length;
  const criticalErrors = errors.filter((e) => e.classification.severity === "critical").length;
  const fixedHighConfidence = errors.filter(
    (e) => e.autoFixApplied && e.analysis.confidence >= 0.8
  ).length;

  return {
    summary: {
      totalErrors: metrics.totalErrors,
      fixedErrors: metrics.fixedErrors,
      fixSuccessRate: `${(metrics.successRate * 100).toFixed(1)}%`,
      avgConfidence: `${(metrics.avgConfidence * 100).toFixed(1)}%`,
    },
    breakdown: {
      highConfidenceErrors,
      criticalErrors,
      fixedHighConfidenceErrors: fixedHighConfidence,
      errorsByCategory: metrics.errorsByCategory,
    },
    topPatterns: getTopPatterns(errors),
    recentErrors: errors.slice(-5).reverse(),
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Get top error patterns
 */
function getTopPatterns(errors) {
  const patternCount = {};

  errors.forEach((e) => {
    e.classification?.patterns?.forEach((p) => {
      patternCount[p] = (patternCount[p] || 0) + 1;
    });
  });

  return Object.entries(patternCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([pattern, count]) => ({ pattern, count }));
}

/**
 * Export analytics as CSV
 */
export function exportErrorsAsCSV(analyticsPath) {
  const errors = getAllErrors(analyticsPath);

  const headers = [
    "ID",
    "Error",
    "FilePath",
    "Category",
    "Severity",
    "Confidence",
    "Fixed",
    "CreatedAt",
  ];

  const rows = errors.map((e) => [
    e.id,
    e.error.replace(/"/g, '""'),
    e.filePath || "unknown",
    e.classification?.category || "unknown",
    e.classification?.severity || "low",
    e.analysis?.confidence || 0,
    e.autoFixApplied ? "yes" : "no",
    e.createdAt,
  ]);

  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return csv;
}

/**
 * Clear old analytics data (older than days)
 */
export function clearOldAnalytics(analyticsPath, days = 30) {
  try {
    const errorsPath = path.join(analyticsPath, ERRORS_DB);
    const data = JSON.parse(fs.readFileSync(errorsPath, "utf-8"));

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const filtered = data.errors.filter((e) => new Date(e.createdAt) > cutoffDate);

    const removed = data.errors.length - filtered.length;

    data.errors = filtered;
    fs.writeFileSync(errorsPath, JSON.stringify(data, null, 2));

    return { removed, remaining: filtered.length };
  } catch (err) {
    console.error("❌ Failed to clear old analytics:", err.message);
    return null;
  }
}
