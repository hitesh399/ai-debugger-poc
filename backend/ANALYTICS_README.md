# Phase 5: Analytics & Testing

## Overview

Phase 5 provides comprehensive analytics, error tracking, regression testing, and a web dashboard for monitoring the AI debugger's effectiveness.

## Components

### 1. Error Classification System
**File:** `errorClassifier.js`

Automatically categorizes errors by type and pattern:
- **Categories**: Runtime, Type, React, Async, Memory, Logic, Network, Unknown
- **Pattern Detection**: 8+ error patterns (null/undefined, type errors, hooks, async, memory, etc.)
- **Severity Scoring**: Critical, High, Medium, Low
- **Error Similarity**: Find duplicate/similar errors

```javascript
import { classifyError } from "./errorClassifier.js";

const classification = classifyError(error, stack, code);
// {
//   category: "react",
//   patterns: ["REACT_HOOK", "NULL_UNDEFINED"],
//   severity: "high",
//   timestamp: "2026-06-12T..."
// }
```

### 2. Analytics Engine
**File:** `analyticsEngine.js`

Persistent storage and analysis of all errors:

**Features:**
- Store error history (last 1000 errors)
- Track fix success rates
- Calculate confidence metrics
- Group errors by category
- Export data as CSV

**Database:**
```
.ai-debugger-analytics/
├── errors.json       # All error records
└── metrics.json      # Aggregated metrics
```

**API:**
```javascript
import {
  storeError,
  getMetrics,
  generateAnalyticsReport,
  getErrorsByCategory,
  exportErrorsAsCSV,
  clearOldAnalytics,
} from "./analyticsEngine.js";

// Store error
storeError(errorSummary, analyticsPath);

// Get report
const report = generateAnalyticsReport(analyticsPath);
// {
//   summary: { totalErrors, fixedErrors, fixSuccessRate, avgConfidence },
//   breakdown: { highConfidenceErrors, criticalErrors, errorsByCategory },
//   topPatterns: [...],
//   recentErrors: [...]
// }

// Export to CSV
const csv = exportErrorsAsCSV(analyticsPath);
```

### 3. Metrics Collector
**File:** `metricsCollector.js`

Real-time performance monitoring:

**Metrics Tracked:**
- Analysis time (ms)
- Auto-fix time (ms)
- PR creation time (ms)
- API response time (ms)
- Memory usage (MB)
- Error rate

**API:**
```javascript
import { globalMetrics } from "./metricsCollector.js";

// Start timing
globalMetrics.startTimer("analysisTime");
// ... do work ...
const duration = globalMetrics.endTimer("analysisTime");

// Get summary
const summary = globalMetrics.getSummary();
// {
//   analysisTime: { count, avg, p95, p99, min, max },
//   apiResponseTime: { ... },
//   memoryUsage: { ... }
// }

// Get statistics
globalMetrics.getAverage("analysisTime");      // Average in ms
globalMetrics.getPercentile("analysisTime", 95); // 95th percentile
```

### 4. Error Replay System
**File:** `errorReplay.js`

Test consistency and run regression tests:

**Features:**
- Replay stored errors through analysis pipeline
- Test fix consistency (determinism)
- Generate regression test suites
- Find regressions in fixes

**API:**
```javascript
import {
  replayError,
  testFixConsistency,
  generateRegressionSuite,
  runRegressionSuite,
  findRegressions,
} from "./errorReplay.js";

// Replay single error
const result = await replayError(errorId, analyticsPath);

// Test consistency (run 3 times, should get same result)
const consistency = await testFixConsistency(errorId, analyticsPath, 3);
// { errorId, testCount, results, allConsistent, consistency: "100%" }

// Generate regression suite
const suite = generateRegressionSuite(analyticsPath, minConfidence = 0.8);
// { suiteId, testCases: [...], totalTests: 42 }

// Run regression suite
const report = await runRegressionSuite(suite);
// { suiteId, passed, total, passRate, results }

// Find regressions
const regressions = findRegressions(analyticsPath);
// { regressions: [...], count, timestamp }
```

### 5. Analytics Dashboard
**File:** `dashboardServer.js`

Web UI for monitoring and analytics:

**Features:**
- Real-time metrics display
- Error history and filtering
- Category breakdown
- Regression test management
- CSV export
- Performance graphs

**Endpoints:**
```
GET  /api/dashboard                    # Main dashboard data
GET  /api/errors                       # List all errors (limit, category, minConfidence)
GET  /api/errors/:id                   # Single error details
POST /api/errors/:id/replay            # Replay error
GET  /api/errors/category/:category    # Errors by category
GET  /api/metrics                      # Current metrics
GET  /api/metrics/export               # Export metrics
POST /api/regression/suite             # Generate regression suite
POST /api/regression/run               # Run regression tests
GET  /api/regressions                  # Find regressions
GET  /api/export/csv                   # Export as CSV
GET  /api/health                       # Health check
```

**Dashboard UI:**
```
http://localhost:3002
```

Shows:
- Total errors, fixed errors, success rate, avg confidence
- Recent errors table
- Category breakdown
- Performance metrics
- Regression test results

---

## Usage

### 1. Automatic Error Tracking

Errors are automatically tracked when analyzed:

```javascript
// Frontend error occurs → Auto-analyzed → Stored in analytics
// .ai-debugger-analytics/
//   └── errors.json  (error added automatically)
```

### 2. View Dashboard

```bash
# Terminal 1: Start AI Debugger server
cd backend
npm run dev
# Runs on http://localhost:3001

# Terminal 2: View analytics dashboard
open http://localhost:3002
```

Dashboard shows:
- 📊 Total errors: 42
- ✅ Fixed errors: 38
- 🎯 Success rate: 90.5%
- 💯 Avg confidence: 87.3%

### 3. Query Specific Errors

```javascript
// Get all critical errors
fetch("http://localhost:3002/api/errors?minConfidence=0.8")
  .then(r => r.json())
  .then(data => console.log(data.errors))

// Get React-specific errors
fetch("http://localhost:3002/api/errors/category/react")
  .then(r => r.json())
  .then(data => console.log(data.errors))
```

### 4. Run Regression Tests

```javascript
// Generate regression test suite from high-confidence fixes
const suite = await fetch("http://localhost:3002/api/regression/suite", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ minConfidence: 0.85 })
}).then(r => r.json());

console.log(`Generated ${suite.totalTests} tests`);

// Run the suite
const results = await fetch("http://localhost:3002/api/regression/run", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ testSuite: suite })
}).then(r => r.json());

console.log(`Pass rate: ${results.passRate}`);
```

### 5. Test Error Consistency

Ensure the same error produces the same fix:

```javascript
// Test an error 3 times
const consistency = await fetch(
  `http://localhost:3002/api/errors/error_123/consistency`,
  { method: "POST" }
).then(r => r.json());

console.log(`Consistency: ${consistency.consistency}`); // "100%"
```

### 6. Export Analytics

```bash
# CSV export
curl http://localhost:3002/api/export/csv > errors.csv

# JSON export
curl http://localhost:3002/api/metrics/export > metrics.json
```

---

## Example Workflow

### Scenario: Monitor Fix Quality Over Time

```javascript
// 1. Dashboard shows 50 errors, 40 fixed (80% success rate)

// 2. Generate regression suite from recent fixes
const suite = generateRegressionSuite(analyticsPath, 0.85);
// 32 high-confidence fixes

// 3. Run regression tests
const results = await runRegressionSuite(suite);
console.log(`Results: ${results.passed}/${results.total} passed`);
// Results: 30/32 passed (93.8%)

// 4. Find the regressions
const regressions = findRegressions(analyticsPath);
console.log(`Found ${regressions.count} potential regressions`);

// 5. Review regression details
regressions.regressions.forEach(error => {
  console.log(`Error: ${error.error}`);
  console.log(`  Was fixed: ${error.autoFixApplied}`);
  console.log(`  Now broken: ${error.analysis.severity}`);
});

// 6. Export for analysis
const csv = exportErrorsAsCSV(analyticsPath);
fs.writeFileSync("error-report.csv", csv);
```

---

## Metrics Reference

### Performance Metrics

```
analysisTime:
  - count: 156              # Number of analyses
  - avg: 1243.45ms          # Average analysis time
  - p95: 1847.23ms          # 95th percentile
  - p99: 2102.56ms          # 99th percentile
  - min: 856.12ms
  - max: 2845.67ms

apiResponseTime:
  - count: 462              # Total API calls
  - avg: 1856.34ms
  - p95: 2456.78ms
  - (One entry per endpoint)

memoryUsage:
  - count: 180              # Samples
  - latest:
    - heapUsed: 45.3MB
    - heapTotal: 128MB
```

### Error Metrics

```
totalErrors: 156            # All errors tracked
fixedErrors: 124            # Auto-fixed
fixSuccessRate: 0.79        # 79% success rate
avgConfidence: 0.82         # 82% average confidence

errorsByCategory:
  - react: 45
  - runtime: 38
  - type: 32
  - async: 28
  - (others)
```

---

## Configuration

### Retention Policy

```javascript
// Keep last 1000 errors in database
// Keep last 100 performance measurements

// Clear errors older than 30 days
clearOldAnalytics(analyticsPath, 30);
```

### Memory Monitoring

```javascript
// Automatically monitors memory every 30 seconds
startMemoryMonitoring(30000); // interval in ms

// Stop monitoring
stopMemoryMonitoring(intervalId);
```

---

## Troubleshooting

### Dashboard Not Loading

```bash
# Check if analytics service is running
curl http://localhost:3002/api/health

# Check analytics directory
ls -la .ai-debugger-analytics/
```

### Regression Tests Failing

```javascript
// Run with verbose logging
const results = await runRegressionSuite(suite);
results.results
  .filter(r => !r.passed)
  .forEach(r => console.log(r.error));
```

### CSV Export Issues

```javascript
// Ensure analytics database exists
initializeAnalytics(projectRoot);

// Check file size
const csv = exportErrorsAsCSV(analyticsPath);
console.log(`CSV size: ${csv.length} bytes`);
```

---

## Best Practices

1. **Regular Monitoring**
   - Check dashboard daily
   - Review regression test results
   - Monitor fix success rate trends

2. **Regression Testing**
   - Run regression suite weekly
   - Investigate failed tests immediately
   - Track regression patterns

3. **Data Retention**
   - Archive old analytics monthly
   - Keep 90 days of data for analysis
   - Clear before code refactors

4. **Performance Optimization**
   - Monitor API response times
   - Track analysis time trends
   - Optimize slow patterns

5. **Quality Assurance**
   - Maintain >80% fix confidence
   - Aim for >90% success rate
   - Review low-confidence fixes manually

---

## Next Steps

- [ ] Add machine learning for better categorization
- [ ] Create alerts for regression detection
- [ ] Build comparative analytics (before/after fixes)
- [ ] Integrate with monitoring tools (DataDog, New Relic)
- [ ] Add team collaboration features
- [ ] Export to JIRA/Azure DevOps
