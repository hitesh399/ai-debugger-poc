/**
 * Centralized API Client
 * All API calls go through this module
 * Handles: error analysis, auto-fix, analytics, metrics, regression testing
 */

const API_BASE = "http://localhost:3001";
const ANALYTICS_BASE = "http://localhost:3002";

export interface RequestConfig {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

/**
 * Generic fetch wrapper with error handling and timeout
 */
async function request<T = unknown>(
  url: string,
  config: RequestConfig = {}
): Promise<T> {
  const {
    method = "GET",
    headers = {},
    body,
    timeout = 30000,
  } = config;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json() as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================================================
// MAIN API (port 3001) - Error Analysis & Auto-Fix
// ============================================================================

/**
 * Analyze an error
 */
export async function analyzeError(payload: any) {
  return request(`${API_BASE}/analyze-error`, {
    method: "POST",
    body: payload,
  });
}

/**
 * Trigger auto-fix
 */
export async function autoFixError(payload: any) {
  return request(`${API_BASE}/auto-fix`, {
    method: "POST",
    body: payload,
  });
}

/**
 * Health check for main API
 */
export async function healthCheckMain() {
  return request(`${API_BASE}/health`, {
    method: "GET",
  });
}

// ============================================================================
// ANALYTICS API (port 3002) - Dashboard & Metrics
// ============================================================================

/**
 * Get dashboard summary
 */
export async function getDashboard() {
  return request(`${ANALYTICS_BASE}/api/dashboard`, {
    method: "GET",
  });
}

/**
 * Get all errors with filtering
 */
export async function getErrors(options?: {
  limit?: number;
  category?: string;
  minConfidence?: number;
}) {
  const params = new URLSearchParams();
  if (options?.limit) params.append("limit", String(options.limit));
  if (options?.category) params.append("category", options.category);
  if (options?.minConfidence) params.append("minConfidence", String(options.minConfidence));

  const url = `${ANALYTICS_BASE}/api/errors${params.toString() ? "?" + params.toString() : ""}`;
  return request(url, { method: "GET" });
}

/**
 * Get single error details
 */
export async function getError(errorId: string) {
  return request(`${ANALYTICS_BASE}/api/errors/${errorId}`, {
    method: "GET",
  });
}

/**
 * Replay an error
 */
export async function replayError(errorId: string) {
  return request(`${ANALYTICS_BASE}/api/errors/${errorId}/replay`, {
    method: "POST",
  });
}

/**
 * Get errors by category
 */
export async function getErrorsByCategory(category: string, limit = 50) {
  return request(
    `${ANALYTICS_BASE}/api/errors/category/${category}?limit=${limit}`,
    { method: "GET" }
  );
}

/**
 * Get current metrics
 */
export async function getMetrics() {
  return request(`${ANALYTICS_BASE}/api/metrics`, {
    method: "GET",
  });
}

/**
 * Export metrics
 */
export async function exportMetrics() {
  return request(`${ANALYTICS_BASE}/api/metrics/export`, {
    method: "GET",
  });
}

/**
 * Generate regression test suite
 */
export async function generateRegressionSuite(minConfidence = 0.8) {
  return request(`${ANALYTICS_BASE}/api/regression/suite`, {
    method: "POST",
    body: { minConfidence },
  });
}

/**
 * Run regression test suite
 */
export async function runRegressionSuite(testSuite: any) {
  return request(`${ANALYTICS_BASE}/api/regression/run`, {
    method: "POST",
    body: { testSuite },
  });
}

/**
 * Find regressions
 */
export async function findRegressions() {
  return request(`${ANALYTICS_BASE}/api/regressions`, {
    method: "GET",
  });
}

/**
 * Export errors as CSV
 */
export async function exportAsCSV(): Promise<Blob> {
  const response = await fetch(`${ANALYTICS_BASE}/api/export/csv`);
  if (!response.ok) throw new Error("Failed to export CSV");
  return response.blob();
}

/**
 * Download CSV file
 */
export async function downloadCSV() {
  const blob = await exportAsCSV();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `errors-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

/**
 * Health check for analytics API
 */
export async function healthCheckAnalytics() {
  return request(`${ANALYTICS_BASE}/api/health`, {
    method: "GET",
  });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if both APIs are available
 */
export async function checkHealthAll(): Promise<{
  mainAPI: boolean;
  analyticsAPI: boolean;
}> {
  try {
    await healthCheckMain();
  } catch (e) {
    return { mainAPI: false, analyticsAPI: false };
  }

  try {
    await healthCheckAnalytics();
  } catch (e) {
    return { mainAPI: true, analyticsAPI: false };
  }

  return { mainAPI: true, analyticsAPI: true };
}
