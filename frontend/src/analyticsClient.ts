import type { AnalyticsMetrics, AnalyticsReport, StoredError } from "./types";
import * as api from "./api";

/**
 * Analytics client for frontend
 * All calls are routed through centralized API client
 */
export class AnalyticsClient {
  /**
   * Get dashboard summary
   */
  static async getDashboard(): Promise<{
    metrics: AnalyticsMetrics;
    report: AnalyticsReport;
  }> {
    return api.getDashboard() as Promise<{
      metrics: AnalyticsMetrics;
      report: AnalyticsReport;
    }>;
  }

  /**
   * Get all errors with filtering
   */
  static async getErrors(options?: {
    limit?: number;
    category?: string;
    minConfidence?: number;
  }): Promise<{ total: number; errors: StoredError[] }> {
    return api.getErrors(options) as Promise<{ total: number; errors: StoredError[] }>;
  }

  /**
   * Get single error details
   */
  static async getError(errorId: string): Promise<StoredError> {
    return api.getError(errorId) as Promise<StoredError>;
  }

  /**
   * Replay an error
   */
  static async replayError(errorId: string): Promise<any> {
    return api.replayError(errorId);
  }

  /**
   * Get errors by category
   */
  static async getErrorsByCategory(
    category: string,
    limit = 50
  ): Promise<{ category: string; total: number; errors: StoredError[] }> {
    return api.getErrorsByCategory(category, limit) as Promise<{
      category: string;
      total: number;
      errors: StoredError[];
    }>;
  }

  /**
   * Get current metrics
   */
  static async getMetrics(): Promise<any> {
    return api.getMetrics();
  }

  /**
   * Export metrics
   */
  static async exportMetrics(): Promise<any> {
    return api.exportMetrics();
  }

  /**
   * Generate regression test suite
   */
  static async generateRegressionSuite(minConfidence = 0.8): Promise<any> {
    return api.generateRegressionSuite(minConfidence);
  }

  /**
   * Run regression test suite
   */
  static async runRegressionSuite(testSuite: any): Promise<any> {
    return api.runRegressionSuite(testSuite);
  }

  /**
   * Find regressions
   */
  static async findRegressions(): Promise<any> {
    return api.findRegressions();
  }

  /**
   * Export errors as CSV
   */
  static async exportAsCSV(): Promise<Blob> {
    return api.exportAsCSV();
  }

  /**
   * Download CSV file
   */
  static async downloadCSV(): Promise<void> {
    return api.downloadCSV();
  }

  /**
   * Check analytics health
   */
  static async health(): Promise<{ status: string; timestamp: string }> {
    return api.healthCheckAnalytics() as Promise<{
      status: string;
      timestamp: string;
    }>;
  }
}

/**
 * Global analytics utility for console
 */
export const analytics = {
  /**
   * Open analytics dashboard
   */
  openDashboard() {
    window.open("http://localhost:3002", "_blank");
  },

  /**
   * Get quick stats
   */
  async stats() {
    try {
      const dashboard = await AnalyticsClient.getDashboard();
      console.group("📊 Analytics Stats");
      console.log("Total Errors:", dashboard.metrics.totalErrors);
      console.log("Fixed Errors:", dashboard.metrics.fixedErrors);
      const successRate = (dashboard.metrics.successRate as number) * 100;
      const avgConfidence = (dashboard.metrics.avgConfidence as number) * 100;
      console.log("Success Rate:", `${successRate.toFixed(1)}%`);
      console.log("Avg Confidence:", `${avgConfidence.toFixed(1)}%`);
      console.log("Top Patterns:", dashboard.report.topPatterns.slice(0, 5));
      console.groupEnd();
      return dashboard;
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  },

  /**
   * Get errors by category
   */
  async byCategory(category: string) {
    try {
      const result = await AnalyticsClient.getErrorsByCategory(category, 10);
      console.log(`${category} errors:`, result.errors);
      return result;
    } catch (err) {
      console.error("Failed to fetch errors:", err);
    }
  },

  /**
   * Show recent errors
   */
  async recent(limit = 5) {
    try {
      const result = await AnalyticsClient.getErrors({ limit });
      console.table(
        result.errors.map((e) => ({
          error: e.error.slice(0, 40),
          category: e.classification?.category,
          severity: e.classification?.severity,
          confidence: `${(e.analysis.confidence * 100).toFixed(0)}%`,
          fixed: e.autoFixApplied ? "✅" : "❌",
        }))
      );
      return result.errors;
    } catch (err) {
      console.error("Failed to fetch recent errors:", err);
    }
  },

  /**
   * Download error report
   */
  async downloadReport() {
    try {
      await AnalyticsClient.downloadCSV();
      console.log("✅ Error report downloaded!");
    } catch (err) {
      console.error("Failed to download report:", err);
    }
  },

  /**
   * Show performance metrics
   */
  async performance() {
    try {
      const metrics = await AnalyticsClient.getMetrics();
      console.table(metrics);
      return metrics;
    } catch (err) {
      console.error("Failed to fetch metrics:", err);
    }
  },

  /**
   * Run regression tests
   */
  async runRegressions() {
    try {
      console.log("🧪 Generating regression suite...");
      const suite = await AnalyticsClient.generateRegressionSuite(0.85);
      console.log(`Generated ${suite.totalTests} tests`);

      console.log("Running tests...");
      const results = await AnalyticsClient.runRegressionSuite(suite);
      console.group("🧪 Regression Test Results");
      console.log(`Pass Rate: ${results.passRate}`);
      console.log(`Passed: ${results.passed}/${results.total}`);
      results.results
        .filter((r: any) => !r.passed)
        .slice(0, 5)
        .forEach((r: any) => {
          console.error(`❌ ${r.testName}: ${r.error}`);
        });
      console.groupEnd();
      return results;
    } catch (err) {
      console.error("Failed to run regressions:", err);
    }
  },
};

// Expose globally
(window as any).analytics = analytics;

