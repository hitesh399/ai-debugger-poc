/**
 * Metrics collector
 * Tracks performance and system metrics
 */

export class MetricsCollector {
  constructor() {
    this.metrics = {
      analysisTime: [],
      fixTime: [],
      prCreationTime: [],
      apiResponseTime: [],
      memoryUsage: [],
      errorRate: [],
    };

    this.startTimes = {};
  }

  /**
   * Start timing a metric
   */
  startTimer(metricName) {
    this.startTimes[metricName] = Date.now();
  }

  /**
   * End timing and record metric
   */
  endTimer(metricName) {
    if (!this.startTimes[metricName]) {
      console.warn(`Timer not started for ${metricName}`);
      return 0;
    }

    const duration = Date.now() - this.startTimes[metricName];
    delete this.startTimes[metricName];

    if (!this.metrics[metricName]) {
      this.metrics[metricName] = [];
    }

    this.metrics[metricName].push(duration);

    // Keep only last 100 measurements per metric
    if (this.metrics[metricName].length > 100) {
      this.metrics[metricName] = this.metrics[metricName].slice(-100);
    }

    return duration;
  }

  /**
   * Record memory usage
   */
  recordMemory() {
    if (typeof process !== "undefined" && process.memoryUsage) {
      const mem = process.memoryUsage();
      this.metrics.memoryUsage.push({
        timestamp: Date.now(),
        heapUsed: mem.heapUsed / 1024 / 1024, // MB
        heapTotal: mem.heapTotal / 1024 / 1024,
        external: mem.external / 1024 / 1024,
      });

      // Keep last 100 samples
      if (this.metrics.memoryUsage.length > 100) {
        this.metrics.memoryUsage = this.metrics.memoryUsage.slice(-100);
      }
    }
  }

  /**
   * Record API response time
   */
  recordAPIResponse(endpoint, duration) {
    this.metrics.apiResponseTime.push({
      endpoint,
      duration,
      timestamp: Date.now(),
    });

    if (this.metrics.apiResponseTime.length > 200) {
      this.metrics.apiResponseTime = this.metrics.apiResponseTime.slice(-200);
    }
  }

  /**
   * Get average for a metric
   */
  getAverage(metricName) {
    const values = this.metrics[metricName] || [];
    if (values.length === 0) return 0;

    if (typeof values[0] === "object") {
      return "Complex metric";
    }

    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Get percentile for a metric
   */
  getPercentile(metricName, percentile = 95) {
    const values = (this.metrics[metricName] || []).filter((v) => typeof v === "number");
    if (values.length === 0) return 0;

    values.sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[index];
  }

  /**
   * Get summary statistics
   */
  getSummary() {
    const summary = {};

    for (const [metricName, values] of Object.entries(this.metrics)) {
      if (values.length === 0) continue;

      if (typeof values[0] === "number") {
        summary[metricName] = {
          count: values.length,
          avg: this.getAverage(metricName).toFixed(2),
          p95: this.getPercentile(metricName, 95).toFixed(2),
          p99: this.getPercentile(metricName, 99).toFixed(2),
          min: Math.min(...values).toFixed(2),
          max: Math.max(...values).toFixed(2),
        };
      } else if (typeof values[0] === "object") {
        summary[metricName] = {
          count: values.length,
          latest: values[values.length - 1],
        };
      }
    }

    return summary;
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.metrics = {
      analysisTime: [],
      fixTime: [],
      prCreationTime: [],
      apiResponseTime: [],
      memoryUsage: [],
      errorRate: [],
    };
    this.startTimes = {};
  }

  /**
   * Export metrics as JSON
   */
  export() {
    return {
      timestamp: new Date().toISOString(),
      summary: this.getSummary(),
      raw: this.metrics,
    };
  }
}

// Global metrics instance
export const globalMetrics = new MetricsCollector();

/**
 * Middleware to track API response times
 */
export function metricsMiddleware(req, res, next) {
  globalMetrics.startTimer("apiResponseTime");

  const originalSend = res.send;
  res.send = function (data) {
    const duration = globalMetrics.endTimer("apiResponseTime");
    globalMetrics.recordAPIResponse(req.method + " " + req.path, duration);

    return originalSend.call(this, data);
  };

  next();
}

/**
 * Monitor memory usage periodically
 */
export function startMemoryMonitoring(intervalMs = 30000) {
  return setInterval(() => {
    globalMetrics.recordMemory();
  }, intervalMs);
}

/**
 * Stop memory monitoring
 */
export function stopMemoryMonitoring(intervalId) {
  if (intervalId) clearInterval(intervalId);
}
