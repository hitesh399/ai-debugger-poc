# 🚀 Quick Start Guide

## Fixed Issues ✅

- **Backend Scripts**: Added `npm run dev` and `npm start` to package.json
- **Syntax Errors**: Fixed prompts.js missing closing brace
- **Import Issues**: Fixed circular import in server.js
- **Dependencies**: Installed all required packages for both frontend and backend

---

## 📋 Prerequisites

- Node.js 18+ (check: `node --version`)
- npm 9+ (check: `npm --version`)
- OpenAI API key (get from https://platform.openai.com/api-keys)

---

## 🎯 Setup Instructions

### 1. Set Environment Variables

```bash
# Create/edit backend/.env
cd backend
echo "OPENAI_API_KEY=sk-your-key-here" > .env
```

**Optional (for PR creation):**
```bash
echo "GITHUB_TOKEN=ghp_your-token-here" >> .env
echo "GITLAB_TOKEN=glpat_your-token-here" >> .env
```

### 2. Install Dependencies (One-time)

```bash
# Backend
cd backend
npm install

# Frontend (separate terminal)
cd frontend
npm install
```

---

## 🏃 Running the System

### Terminal 1: Start Backend + Analytics Dashboard

```bash
cd backend
npm run dev
```

Output:
```
📊 AI Debugger Dashboard running on http://localhost:3002
   Analytics: http://localhost:3002/api/dashboard
   Errors: http://localhost:3002/api/errors
🤖 AI Debugger running on http://localhost:3001
📊 Analytics Dashboard: http://localhost:3002
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm run dev
```

Output:
```
  VITE v8.0.12  ready in 425 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Terminal 3: View Dashboard (Optional)

```bash
open http://localhost:3002
```

---

## 🧪 Test It Out

### Browser Console (http://localhost:5173)

**Trigger an error:**
```javascript
// Throw a test error
const data = undefined;
data.name;

// ✨ AI Debugger will automatically analyze it
```

**View the analysis:**
```javascript
// Check the console for AI Debug Result
// Shows: Confidence, Severity, Root Cause, Fix suggestion
```

**Trigger auto-fix:**
```javascript
// Apply the suggested fix
window.__triggerAutoFix()

// Output shows:
// ✅ Dry-run mode (no files modified)
// 📝 Code changes to be made
```

**View analytics:**
```javascript
// Open analytics dashboard
window.analytics.openDashboard()

// OR get stats
window.analytics.stats()
window.analytics.recent(5)
window.analytics.byCategory("react")
```

---

## 📊 API Endpoints

### Main API (port 3001)
- `POST /analyze-error` - Send error for analysis
- `POST /auto-fix` - Apply fix (dry-run by default)

### Analytics API (port 3002)
- `GET /api/dashboard` - Summary metrics
- `GET /api/errors` - List errors
- `GET /api/metrics` - Performance data
- `POST /api/regression/suite` - Generate tests
- `GET /api/export/csv` - Export data

Test with:
```bash
curl http://localhost:3001/health
curl http://localhost:3002/api/health
```

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3001
lsof -i :3001 | grep -v PID | awk '{print $2}' | xargs kill -9

# Kill process on port 3002
lsof -i :3002 | grep -v PID | awk '{print $2}' | xargs kill -9
```

### Missing Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### TypeScript Errors

```bash
cd frontend
npm run build
```

### OPENAI_API_KEY Error

1. Get key: https://platform.openai.com/api-keys
2. Add to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-...
   ```
3. Restart backend: `npm run dev`

---

## 📁 Project Structure

```
ai-debugger-poc/
├── backend/
│   ├── package.json          ✅ Has npm run dev
│   ├── .env                  ⚙️ Your API keys
│   ├── server.js             ✅ Fixed imports
│   ├── analyze.js            Analysis pipeline
│   ├── prompts.js            ✅ Fixed syntax
│   ├── llmService.js         OpenAI integration
│   ├── analyticsEngine.js    Error storage
│   ├── dashboardServer.js    Web UI (port 3002)
│   └── ...
├── frontend/
│   ├── package.json          ✅ Has npm run dev
│   ├── src/
│   │   ├── main.tsx          Global error handlers
│   │   ├── errorLogger.ts    Error capture
│   │   └── analyticsClient.ts Dashboard access
│   └── ...
└── README_COMPLETE.md        Full documentation
```

---

## 🎯 Next Steps

1. ✅ **Run backend**: `npm run dev` (backend folder)
2. ✅ **Run frontend**: `npm run dev` (frontend folder)
3. ✅ **Test error**: Throw error in browser console
4. ✅ **Check analysis**: View AI Debug Result
5. ✅ **View dashboard**: http://localhost:3002

---

## 💡 Key Commands

```bash
# Install all dependencies
npm install              # Run in backend/ and frontend/ directories

# Start services
npm run dev             # Run in backend/ or frontend/

# Build frontend
npm run build           # Frontend only

# Lint code
npm run lint            # Frontend only

# View dashboard
open http://localhost:3002

# Check health
curl http://localhost:3001/health
curl http://localhost:3002/api/health
```

---

## ✨ Features Ready to Use

- ✅ Automatic error capture
- ✅ AI-powered analysis with OpenAI
- ✅ Multi-file context loading
- ✅ React-specific error detection
- ✅ Safe auto-fix with dry-run
- ✅ GitHub/GitLab PR creation
- ✅ Analytics dashboard
- ✅ Regression testing
- ✅ Error export to CSV

---

## 🎓 Learn More

- See `AUTO_FIX_README.md` for PR automation
- See `ANALYTICS_README.md` for analytics API
- See `README_COMPLETE.md` for full architecture

---

**System is ready to use! 🚀**
