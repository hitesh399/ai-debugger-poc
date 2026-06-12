# 🧪 Error Tracking Test Suite - Complete Guide

## Quick Start

### 1. Start Both Services

```bash
# Terminal 1: Backend + Analytics
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

### 2. Open Test Page

Visit: **http://localhost:5173**

You'll see the **🧪 AI Debugger Test Suite** with 6 error buttons ready to trigger.

---

## 📊 Full Tracking Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. TRIGGER ERROR (TestPage.tsx)                                 │
│    Click a button → throws Error → caught by ErrorBoundary     │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. CAPTURE ERROR (errorLogger.ts)                               │
│    Extract: message, stack, file path, component context       │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. SEND TO BACKEND (api.ts → POST /analyze-error)               │
│    HTTP Request: http://localhost:3001/analyze-error            │
│    Body: { error, stack, filePath, componentStack }             │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. BACKEND ANALYSIS (server.js → analyze.js)                    │
│    ✓ Load related source files (contextBuilder.js)             │
│    ✓ Detect React patterns (reactPatterns.js)                  │
│    ✓ Call LLM OpenAI API (llmService.js)                       │
│    ✓ Calculate confidence score                                │
│    Response: { rootCause, fix, confidence, severity }          │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. CONSOLE OUTPUT (Browser DevTools - F12)                      │
│    🚀 Sending payload: {...}                                   │
│    🔥 AI Debug Result: { confidence: 0.92, fix: '...' }       │
│    (User can trigger auto-fix from console)                     │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. STORE IN ANALYTICS (analyticsEngine.js)                      │
│    File: .ai-debugger-analytics/errors.json                    │
│    Data: Error + analysis + metadata + timestamp               │
│    Max: Last 1000 errors stored                                 │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. UPDATE METRICS (metricsCollector.js)                         │
│    File: .ai-debugger-analytics/metrics.json                   │
│    Data: totalErrors, fixedErrors, successRate, avgConfidence  │
│    Also: Performance metrics (analysis time, memory usage)      │
└──────────────────────────┬──────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 8. VIEW IN DASHBOARD (http://localhost:3002)                    │
│    ✓ Error list with sorting/filtering                         │
│    ✓ Metrics charts                                            │
│    ✓ Category breakdown                                        │
│    ✓ Regression test results                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧪 Test Suite Features

### 6 Pre-Built Error Types

1. **🔴 Null Reference** - `undefined.property`
   - Tests: Null/undefined detection
   - Expected Fix: Add optional chaining

2. **🔴 Type Error** - `"string".forEach()`
   - Tests: Type safety detection
   - Expected Fix: Type check before method call

3. **🔴 Array Error** - `array[10].method()`
   - Tests: Bounds checking
   - Expected Fix: Add index validation

4. **🔴 Property Error** - `object.undefined.property`
   - Tests: Deep property access
   - Expected Fix: Add existence checks

5. **🔴 Async Error** - `throw new Error("Async failed")`
   - Tests: Promise error handling
   - Expected Fix: Add try-catch wrapper

6. **🔴 React Hook Error** - Simulated hook violation
   - Tests: React pattern detection
   - Expected Fix: Add dependency array

---

## 🎯 What to Watch in Console

Open **DevTools** (F12) and watch the Console tab:

```javascript
// Step 1: Error triggered
🔴 Triggering NULL REFERENCE error...

// Step 2: Error captured and sent
🚀 Sending payload: {
  error: "Cannot read property 'name' of undefined",
  stack: "at triggerNullError (http://localhost:5173...)",
  filePath: "src/TestPage.tsx",
  componentStack: "..."
}

// Step 3: AI analysis result
🔥 AI Debug Result: {
  rootCause: "Null/undefined value accessed",
  explanation: "The variable 'data' is undefined. Attempting to access its 'name' property...",
  fix: "Add optional chaining: data?.name",
  code: "const name = data?.name || 'default';",
  affectedLines: [39],
  relatedPatterns: ["NULL_UNDEFINED"],
  confidence: 0.92,
  severity: "high"
}
```

---

## 🔧 Trigger Auto-Fix from Console

After error analysis, use these console commands:

```javascript
// Dry-run (shows changes without applying)
window.__triggerAutoFix()

// Actually apply the fix
window.__triggerAutoFix({ autoDryRun: false })

// Create PR on GitHub
window.__triggerAutoFix({
  autoDryRun: false,
  createPR: true,
  gitPlatform: "github",
  prConfig: {
    token: "ghp_your_token_here",
    owner: "your-org",
    repo: "your-repo"
  }
})
```

---

## 📊 View Analytics

### In Test Suite

Click these buttons:
- **📊 Get Stats** - Show quick statistics
- **📈 View Dashboard** - Open http://localhost:3002

### From Console

```javascript
// Quick stats
window.analytics.stats()

// Recent errors
window.analytics.recent(10)

// Errors by category
window.analytics.byCategory("react")

// Performance metrics
window.analytics.performance()

// Run regression tests
window.analytics.runRegressions()

// Download error report
window.analytics.downloadReport()
```

---

## 📈 Analytics Dashboard

**URL:** http://localhost:3002

### Dashboard Shows:

1. **Summary Metrics**
   - Total Errors
   - Fixed Errors
   - Success Rate
   - Average Confidence

2. **Error List**
   - Timestamp
   - Error message
   - Category
   - Severity
   - Confidence
   - Status (fixed/pending)

3. **Category Breakdown**
   - React errors
   - Runtime errors
   - Type errors
   - Async errors
   - Memory leaks
   - etc.

4. **Regression Tests**
   - Pass/Fail rate
   - Test results
   - Inconsistencies detected

5. **Export Options**
   - Download as CSV
   - JSON export

---

## 🗂️ File System Tracking

Errors are stored locally in:

```
backend/.ai-debugger-analytics/
├── errors.json          # Last 1000 errors
│   └── Array of:
│       - id
│       - error message
│       - classification (category, patterns)
│       - analysis (confidence, fix)
│       - autoFixApplied (true/false)
│       - createdAt (timestamp)
│
└── metrics.json         # Aggregated statistics
    └── metrics:
        - totalErrors: 42
        - fixedErrors: 33
        - successRate: 0.786
        - avgConfidence: 0.82
        - errorsByCategory: {...}
```

---

## 🔍 Debug Example Flow

### Trigger "Null Reference" Error

**Click Button:** 🔴 Null Reference

**Console Output:**
```
🔴 Triggering NULL REFERENCE error...
🚀 Sending payload: {...}
🔥 AI Debug Result: {
  confidence: 0.92,
  severity: "high",
  rootCause: "Undefined value accessed",
  fix: "Add optional chaining operator"
}
```

**Check Backend Log:**
```
Backend: POST /analyze-error received
Analyzing: Cannot read property 'name' of undefined
Loading context from: src/TestPage.tsx
Detecting patterns...
Calling LLM...
Response: Confidence 0.92 - HIGH severity
Storing in analytics...
```

**Check Analytics:**
```
Dashboard now shows: +1 error
Category: Runtime
Severity: HIGH
Confidence: 92%
```

**View File System:**
```bash
cat backend/.ai-debugger-analytics/errors.json
# Shows new error entry

cat backend/.ai-debugger-analytics/metrics.json
# Shows: totalErrors +1, avgConfidence updated
```

---

## ✅ Complete Checklist

After triggering an error, verify:

- [ ] Error appears in Console (🔥 AI Debug Result)
- [ ] Auto-fix suggestion shown with high confidence
- [ ] Click "📊 Get Stats" shows error count increased
- [ ] Open Dashboard (localhost:3002) shows error in list
- [ ] Error category correctly identified
- [ ] Severity badge matches (🔴 high, 🟡 medium, etc.)
- [ ] Confidence score visible (>80% for auto-fix eligible)
- [ ] Can trigger auto-fix from "⚙️ Trigger Auto-Fix" button
- [ ] Check backend/.ai-debugger-analytics/errors.json has new entry

---

## 🚀 Advanced Testing

### Test Multiple Error Types

1. Trigger all 6 errors one by one
2. Check Dashboard categories are populated
3. View Success Rate (should show fixed vs analyzed)

### Test Auto-Fix

1. Trigger error with confidence > 80%
2. Click "⚙️ Trigger Auto-Fix"
3. Check console for "✅ Fixed Applied: true"
4. In Dashboard, error should show ✅ status

### Test Regression Suite

1. Generate a few fixes with high confidence
2. Click "🧪 Run Regressions" (from console)
3. View regression results
4. Check consistency (should be >90%)

---

## 🎓 Key Concepts

### Confidence Score (0-1)
- \> 0.8: Auto-fix eligible ✅
- 0.6-0.8: Manual review recommended ⚠️
- < 0.6: Manual investigation needed ❌

### Severity Levels
- **Critical 🔴** - Memory leaks, infinite loops
- **High 🟠** - Null/type errors, crashes
- **Medium 🟡** - Async issues, warnings
- **Low 🟢** - Logic issues, optimizations

### Error Categories
- React - Hook violations, prop issues
- Runtime - Null/undefined, property access
- Type - Type mismatches, method errors
- Async - Promise rejections, timeout issues
- Memory - Leaks, resource issues
- Network - Request/response errors
- Logic - Business logic bugs
- Unknown - Uncategorized

---

## 📱 Quick Links

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Analytics Dashboard: http://localhost:3002
- Backend Health: http://localhost:3001/health
- Analytics Health: http://localhost:3002/api/health

---

## 🐛 Troubleshooting

**No error in console?**
- Check F12 DevTools is open
- Check Console tab (not Network)
- Verify ErrorBoundary is mounted

**Auto-fix not working?**
- Check confidence > 0.8
- Check OPENAI_API_KEY in backend/.env
- Check backend logs for LLM errors

**Analytics not showing?**
- Refresh dashboard (localhost:3002)
- Check backend/.ai-debugger-analytics/ exists
- Check backend logs for storage errors

**API not responding?**
- Verify both services running (npm run dev)
- Check ports 3001 and 3002 are free
- Check CORS headers (should be *)

---

## 💡 Next Steps

1. **Test all 6 errors** - Click each button, watch console
2. **View analytics** - Click "📈 View Dashboard"
3. **Trigger auto-fix** - Click "⚙️ Trigger Auto-Fix" button
4. **Run regression** - Use console: `analytics.runRegressions()`
5. **Export data** - Use console: `analytics.downloadReport()`

**Happy debugging!** 🎉
