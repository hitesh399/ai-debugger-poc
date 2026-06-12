# 👨‍💻 Development Guide

For developers wanting to extend or modify AI Debugger.

---

## 🏗️ Project Architecture Overview

### Core Flow

```
Error Occurs (Browser)
    ↓
ErrorBoundary catches (React)
    ↓
Send to POST /analyze-error (Frontend → Backend)
    ↓
Load Context (Multi-file, 2 dependencies)
    ↓
Detect Patterns (10+ React patterns)
    ↓
Build LLM Prompt (With context & patterns)
    ↓
Call LLM (OpenAI/Groq/Ollama)
    ↓
Calculate Confidence (0-1 score)
    ↓
Store in Analytics (JSON database)
    ↓
Return to Frontend (Display analysis)
    ↓
(Optional) Auto-Fix
    ↓
(Optional) Create PR
```

---

## 📁 Key Files & Responsibilities

### Backend Core Analysis

| File | Purpose | Key Functions |
|------|---------|---|
| `server.js` | Express setup, CORS, endpoints | `app.post("/analyze-error")` |
| `analyze.js` | Main orchestrator | `analyzeError()` |
| `contextBuilder.js` | Load related files | `buildContext()`, `formatContextForLLM()` |
| `importParser.js` | Parse ES6 imports | `extractImports()`, `parseImportPath()` |
| `fileResolver.js` | Resolve import paths | `resolveImportPath()` |
| `reactPatterns.js` | Detect React issues | `detectReactPatterns()` |
| `llmService.js` | LLM integration | `callLLM()` |
| `prompts.js` | LLM prompts | `buildPrompt()` |

### Backend Auto-Fix & PR

| File | Purpose | Key Functions |
|------|---------|---|
| `autoFixer.js` | Apply code changes | `applyFix()` |
| `autoFixOrchestrator.js` | Coordinate fix process | `executeAutoFix()` |
| `gitService.js` | Git operations | `createBranch()`, `commit()`, `push()` |
| `prGenerator.js` | PR creation | `createGitHubPR()`, `createGitLabMR()` |

### Backend Analytics

| File | Purpose | Key Functions |
|------|---------|---|
| `analyticsEngine.js` | Data storage & queries | `storeError()`, `getMetrics()` |
| `errorClassifier.js` | Error categorization | `classifyError()` |
| `metricsCollector.js` | Performance monitoring | `recordMetric()` |
| `errorReplay.js` | Regression testing | `replayError()`, `generateRegressionSuite()` |
| `dashboardServer.js` | Web UI server | REST endpoints for dashboard |

### Frontend

| File | Purpose | Key Functions |
|------|---------|---|
| `main.tsx` | Entry point | Global error handlers |
| `App.tsx` | Router | App component |
| `ErrorBoundary.tsx` | React error boundary | `componentDidCatch()` |
| `errorLogger.ts` | Capture errors | `logError()` |
| `api.ts` | Centralized HTTP | All API calls |
| `analyticsClient.ts` | Dashboard utilities | `window.analytics.*` |
| `TestPage.tsx` | Testing UI | 6 test error generators |

---

## 🔄 How to Add a Feature

### Example 1: Add New React Error Pattern

**Goal**: Detect when `useState` is called conditionally

**Steps**:

1. **Edit `backend/reactPatterns.js`**

```javascript
// Add to patterns array (around line 30)
const patterns = [
  // ... existing patterns
  {
    name: "CONDITIONAL_USESTATE",
    regex: /if\s*\(\s*.*?\s*\)\s*\{[\s\S]*?useState/,
    message: "useState called conditionally",
    fix: "Move setState outside conditional block"
  }
];

// Add to detectReactPatterns() function
export function detectReactPatterns(code, error) {
  const detected = [];
  
  // ... existing detections
  
  // Add your pattern
  if (code.match(patterns[4].regex)) {
    detected.push({
      name: "CONDITIONAL_USESTATE",
      severity: "high",
      message: patterns[4].message,
      fix: patterns[4].fix
    });
  }
  
  return detected;
}
```

2. **Update LLM Prompt** (`backend/prompts.js`)

```javascript
export function getReactPromptAddition(patterns) {
  let addition = "\n\nDETECTED REACT PATTERNS:\n";
  
  for (const pattern of patterns) {
    if (pattern.name === "CONDITIONAL_USESTATE") {
      addition += "\n- Conditional Hook Call: " + pattern.message;
      addition += "\n  Fix: " + pattern.fix;
    }
  }
  
  return addition;
}
```

3. **Test Locally**

```bash
# Create test case that triggers pattern
# Click error button in TestPage
# Check console for pattern detection
# Verify fix suggestion includes your pattern
```

### Example 2: Add New API Endpoint

**Goal**: Add endpoint to get errors by severity

**Steps**:

1. **Add to Backend** (`backend/server.js`)

```javascript
// Add after existing endpoints
app.get("/api/errors/severity/:level", (req, res) => {
  try {
    const { level } = req.params;
    const errors = getAllErrors(analyticsPath)
      .filter(e => e.classification?.severity === level);
    
    res.json({
      severity: level,
      count: errors.length,
      errors: errors
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

2. **Add to Frontend** (`frontend/src/api.ts`)

```javascript
export async function getErrorsBySeverity(severity: string) {
  return request(
    `${ANALYTICS_BASE}/api/errors/severity/${severity}`,
    { method: "GET" }
  ) as Promise<any>;
}
```

3. **Add to Analytics Client** (`frontend/src/analyticsClient.ts`)

```javascript
static async getErrorsBySeverity(severity: string): Promise<any> {
  return api.getErrorsBySeverity(severity);
}

// Add console utility
async bySeverity(severity: string) {
  try {
    const result = await AnalyticsClient.getErrorsBySeverity(severity);
    console.log(`${severity.toUpperCase()} errors:`, result.errors);
    return result;
  } catch (err) {
    console.error("Failed to fetch errors:", err);
  }
}
```

4. **Test from Console**

```javascript
// Browser console
window.analytics.bySeverity("high")
```

---

## 🧪 Testing Your Changes

### Unit Testing Pattern

```javascript
// In your change
function myNewFunction(input) {
  if (!input) throw new Error("Input required");
  return process(input);
}

// Test locally
console.assert(myNewFunction("test") === expected, "Should process input");
console.assert(() => myNewFunction(null), "Should throw on null");
```

### Integration Testing

```bash
# 1. Trigger error in browser
# http://localhost:5173 → Click button

# 2. Watch backend logs
# Terminal running npm run dev
# Look for your log messages

# 3. Check console
# F12 → Console tab
# Verify your change is working

# 4. Check analytics
# http://localhost:3002
# See if data is stored correctly
```

### Performance Testing

```javascript
// Measure time
const start = performance.now();
// Your code here
const end = performance.now();
console.log(`Took ${end - start}ms`);

// Current targets:
// - Analysis: < 2 seconds
// - API response: < 2 seconds
// - Storage: < 100ms
```

---

## 🔍 Debugging Guide

### Backend Debugging

```bash
# 1. Add console.log
console.log("🔍 Debug:", variable);

# 2. Run with logging
npm run dev
# Output appears in terminal

# 3. Watch for markers
# ✅ Success indicators
# ❌ Error indicators
# 🔍 Debug info
# 📊 Stats
```

### Frontend Debugging

```javascript
// Browser console (F12)

// Check API calls
console.log("Request payload:", payload);

// Check responses
console.log("AI Result:", result);

// Check state
console.log("Last analysis:", window.__lastAnalysis);
```

### Database Debugging

```bash
# View stored errors
cat backend/.ai-debugger-analytics/errors.json | jq '.errors[0]'

# View metrics
cat backend/.ai-debugger-analytics/metrics.json | jq '.metrics'

# Count errors
grep -o '"id"' backend/.ai-debugger-analytics/errors.json | wc -l
```

---

## 📝 Code Standards

### TypeScript Rules (Frontend)

```typescript
// ✅ DO: Type everything
interface ErrorPayload {
  error: string;
  stack: string;
}

// ❌ DON'T: Use any
const result: any = response.json();

// ✅ DO: Use async/await
async function fetchData() {
  const data = await api.getData();
}

// ❌ DON'T: Use Promise chaining
api.getData().then(data => {});
```

### JavaScript Rules (Backend)

```javascript
// ✅ DO: Use ES6 modules
import { helper } from "./helper.js";
export function myFunction() {}

// ❌ DON'T: Use require
const helper = require("./helper.js");

// ✅ DO: Error handling
try {
  result = await riskyOperation();
} catch (err) {
  console.error("Operation failed:", err);
  throw new Error(`Failed: ${err.message}`);
}

// ✅ DO: Use comments
// Complex logic here - explain why
const confidence = calculateConfidence(response);
```

### Naming Conventions

```javascript
// Files
// ✅ camelCase: errorLogger.ts, autoFixer.js
// ❌ snake_case: error_logger.ts
// ❌ PascalCase: ErrorLogger.ts (for components only)

// Functions
// ✅ camelCase verbs: calculateConfidence(), buildPrompt()
// ❌ nouns: confidence(), prompt()

// Constants
// ✅ UPPER_SNAKE_CASE: MAX_FILES, CONFIDENCE_THRESHOLD
// ❌ camelCase: maxFiles, confidenceThreshold (unless const)

// Classes/Components
// ✅ PascalCase: ErrorBoundary, AnalyticsClient
// ❌ camelCase: errorBoundary
```

---

## 🚀 Performance Optimization

### Current Metrics

```
Analysis Time: 1.2s avg
- Context loading: 300ms
- LLM call: 800ms
- Response processing: 100ms

API Response: 1.8s avg
- Network: 600ms
- Backend processing: 1.2s

Memory: 45 MB heap
```

### Optimization Opportunities

```javascript
// 1. Cache LLM responses for similar errors
// If error contains "Cannot read property" 
// and we've seen it before, return cached result

// 2. Parallel file loading
// Load context files in parallel instead of sequential
Promise.all([
  fs.readFile(file1),
  fs.readFile(file2),
  fs.readFile(file3)
])

// 3. Lazy load analytics
// Don't load all 1000 errors at startup
// Load only recent 50, fetch more on demand

// 4. Compress storage
// Store errors as compressed JSON
// Saves ~30% space
```

---

## 📚 Adding Documentation

### Comment Format

```javascript
/**
 * Brief one-line description
 * 
 * Longer explanation of what this function does,
 * why it exists, and any important context.
 * 
 * @param {string} error - The error message
 * @param {string} stack - Full stack trace
 * @returns {Promise<Analysis>} Analysis result
 * 
 * @example
 * const result = await analyze("Error message", stackTrace);
 */
export async function analyze(error, stack) {
  // Implementation
}
```

### Update README

1. Add feature to feature list
2. Update architecture if needed
3. Add API documentation if endpoint
4. Include example usage

---

## 🔄 Git Workflow

### Making Changes

```bash
# 1. Create branch
git checkout -b feature/your-feature

# 2. Make changes
# Edit files...

# 3. Test locally
npm run dev
# Test in browser: http://localhost:5173

# 4. Commit
git add -A
git commit -m "feat: description of change

Optional detailed description here.
- What was added
- Why it was needed
- How it works"

# 5. Push
git push origin feature/your-feature

# 6. Create PR on GitHub
# Describe: What, Why, How
```

### Commit Message Format

```
feat: add new error pattern detection
fix: resolve CORS issue in analytics endpoint
docs: update README with new features
refactor: optimize context loading
test: add regression test suite
chore: update dependencies
```

---

## 🎯 Common Tasks

### Task 1: Extend LLM Prompt

**File**: `backend/prompts.js`

```javascript
// Add information to the prompt
export function buildPrompt(error, stack, code) {
  let prompt = `Base prompt...`;
  
  // Add new section
  prompt += `\n\nADDITIONAL INFO:\n`;
  prompt += `- Stack depth: ${stack.split('\n').length}`;
  prompt += `- File complexity: ${code.split('\n').length} lines`;
  
  return prompt;
}
```

### Task 2: Add Error Category

**File**: `backend/errorClassifier.js`

```javascript
export function classifyError(error) {
  // Add new category
  if (error.includes("Network") || error.includes("fetch")) {
    return "network"; // Add to categories
  }
}
```

### Task 3: Modify Auto-Fix Logic

**File**: `backend/autoFixer.js`

```javascript
// Change confidence threshold
export const CONFIDENCE_THRESHOLD = 0.9; // Changed from 0.8

// Or add pre-fix validation
function validateBeforeFix(code, change) {
  // Check if change would break code
  return !containsSyntaxError(modifiedCode);
}
```

### Task 4: Add Console Utility

**File**: `frontend/src/analyticsClient.ts`

```javascript
export const analytics = {
  // ... existing utilities
  
  // Add new one
  async categoryStats() {
    try {
      const errors = await AnalyticsClient.getErrors();
      const stats = {};
      errors.errors.forEach(e => {
        const cat = e.classification?.category || "unknown";
        stats[cat] = (stats[cat] || 0) + 1;
      });
      console.table(stats);
      return stats;
    } catch (err) {
      console.error("Failed:", err);
    }
  }
};
```

Usage:
```javascript
window.analytics.categoryStats()
```

---

## 🧪 Testing Checklist

Before committing:

```
Code Quality:
[ ] No console.log() left in code (use proper logging)
[ ] No TODO comments without explanation
[ ] No magic numbers (use constants)
[ ] Error handling for all async operations
[ ] Types correct (TypeScript passes)

Functionality:
[ ] Feature works locally
[ ] No regressions in existing features
[ ] All required files have been created
[ ] Dependencies updated if needed

Performance:
[ ] No new memory leaks
[ ] Analysis time < 2 seconds
[ ] API response < 2 seconds
[ ] Storage size reasonable

Security:
[ ] No exposed API keys/secrets
[ ] Input validation on API endpoints
[ ] No SQL injection risks (not applicable, using JSON)
[ ] No XSS vulnerabilities

Documentation:
[ ] Code comments added
[ ] README updated if needed
[ ] Examples provided
[ ] Troubleshooting updated if needed
```

---

## 🔗 Useful Resources

### Project Files

- [README.md](./README.md) - Complete overview
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Installation
- [QUICKSTART.md](./QUICKSTART.md) - Quick reference
- [ERROR_TRACKING_GUIDE.md](./ERROR_TRACKING_GUIDE.md) - Testing

### External Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [OpenAI API Docs](https://platform.openai.com/docs)

---

## 📞 Getting Help

### Before Asking

1. Check existing code for similar implementations
2. Search GitHub issues for related problems
3. Read relevant documentation section
4. Test locally with debug logging

### When Asking

Include:
- What you're trying to do
- What you've already tried
- Error message or unexpected behavior
- Code snippet showing the issue
- Environment (OS, Node version, etc.)

---

**Happy coding!** 🚀

For questions, refer back to specific sections or create a GitHub issue.
