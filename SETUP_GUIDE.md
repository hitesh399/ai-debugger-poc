# 🔧 Setup Guide - From Zero to Running

Complete step-by-step guide to get AI Debugger running on any system.

---

## 📋 Prerequisites

Before starting, verify you have:

```bash
# Check Node.js version (need 18+)
node --version
# Output: v18.0.0 or higher ✓

# Check npm version (need 9+)
npm --version
# Output: 9.0.0 or higher ✓

# Check Git
git --version
# Output: git version 2.x.x ✓
```

If any are missing:
- **Node.js**: https://nodejs.org (download LTS)
- **Git**: https://git-scm.com

---

## 🚀 5-Minute Setup

### Step 1: Clone Repository

```bash
# Clone from GitHub
git clone https://github.com/your-username/ai-debugger-poc.git
cd ai-debugger-poc

# Verify structure
ls -la
# Should show: backend/ frontend/ README.md etc.
```

### Step 2: Get OpenAI API Key

1. Go to: **https://platform.openai.com/api-keys**
2. Sign up (if needed) - takes 2 minutes
3. Click: **"Create new secret key"**
4. Copy key (starts with `sk-`)
5. **Never share this key!**

### Step 3: Install & Configure Backend

```bash
cd backend

# Install dependencies
npm install
# Output: added XXX packages in XXs

# Create .env file with your key
cat > .env << EOF
OPENAI_API_KEY=sk-your-copied-key-here
EOF

# Verify it worked
cat .env
# Should show your key
```

### Step 4: Install Frontend

```bash
cd ../frontend

# Install dependencies
npm install
# Output: added XXX packages in XXs
```

### Step 5: Start Services

```bash
# Terminal 1: Backend
cd backend
npm run dev
# Wait for: "🤖 AI Debugger running on http://localhost:3001"

# Terminal 2 (NEW TERMINAL): Frontend
cd frontend
npm run dev
# Wait for: "http://localhost:5173"
```

### Step 6: Test It

1. Open browser: **http://localhost:5173**
2. Click: **🔴 Null Reference** button
3. Open DevTools: **F12**
4. Check Console tab for: **🔥 AI Debug Result**
5. View analytics: **http://localhost:3002**

✅ **Done!** You're up and running!

---

## 📁 Detailed Installation

### Backend Setup (Detailed)

```bash
cd backend

# 1. Install dependencies
npm install
# This creates node_modules/ directory
# Takes: 30-60 seconds

# 2. Create environment file
# Copy template
cp .env.example .env

# 3. Edit .env with your API key
# Option A: Using nano
nano .env
# Type/paste OPENAI_API_KEY=sk-...
# Press Ctrl+X → Y → Enter

# Option B: Using echo
echo "OPENAI_API_KEY=sk-your-key-here" > .env

# Option C: Using VS Code
code .env
# Edit and save

# 4. Verify setup
npm run dev
# You should see output without errors
```

### Frontend Setup (Detailed)

```bash
cd frontend

# 1. Install dependencies
npm install
# Creates node_modules/ and package-lock.json

# 2. Build to verify setup works
npm run build
# Output: "✓ built in XXXms"

# 3. Start dev server
npm run dev
# Output: "http://localhost:5173"
```

---

## ✅ Verification Checklist

After setup, verify each component:

### Backend Health

```bash
# Check if backend is running
curl http://localhost:3001/health
# Should return JSON: {"status":"ok",...}

# If error: "Connection refused"
# → Backend not running, start with: npm run dev
```

### Analytics Health

```bash
# Check if analytics is running
curl http://localhost:3002/api/health
# Should return JSON with status

# If error: "Connection refused"
# → Analytics not running, backend likely crashed
```

### Frontend Access

```bash
# Check if frontend is accessible
curl -s http://localhost:5173 | head -20
# Should return HTML code

# If error: "Connection refused"
# → Frontend not running, start with: npm run dev
```

### LLM Integration

```bash
# Test direct API call (requires backend running)
curl -X POST http://localhost:3001/analyze-error \
  -H "Content-Type: application/json" \
  -d '{
    "error": "Test error",
    "stack": "at test",
    "filePath": "src/test.ts"
  }'

# Should return JSON with analysis
# If error "Analysis failed": OpenAI key invalid
```

---

## 🐛 Common Setup Issues

### Issue 1: "npm: command not found"

**Cause**: Node.js not installed

**Fix**:
```bash
# Install Node.js
# macOS
brew install node

# Windows
# Download from: https://nodejs.org

# Linux (Ubuntu)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### Issue 2: "Port 3001 already in use"

**Cause**: Another process using the port

**Fix**:
```bash
# macOS/Linux
lsof -i :3001 | grep -v PID | awk '{print $2}' | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Then restart: npm run dev
```

### Issue 3: "OPENAI_API_KEY invalid"

**Cause**: Wrong API key or key not set

**Fix**:
```bash
# 1. Check if .env exists
ls backend/.env

# 2. Check if key is set
cat backend/.env | grep OPENAI_API_KEY

# 3. If empty or wrong:
# a) Get real key from: https://platform.openai.com/api-keys
# b) Update: echo "OPENAI_API_KEY=sk-..." > backend/.env
# c) Restart backend: npm run dev
```

### Issue 4: "npm install takes forever"

**Cause**: Slow network or slow disk

**Fix**:
```bash
# Use faster npm mirror
npm config set registry https://registry.npmmirror.com

# Or restart npm after it times out
npm install

# Or use npm ci (cleaner install)
npm ci
```

### Issue 5: "Cannot find module"

**Cause**: Dependencies not fully installed

**Fix**:
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install

# Or
npm ci
```

### Issue 6: "Analysis failed"

**Cause**: OpenAI API key invalid

**Fix**:
1. Verify key format: starts with `sk-`
2. Check it's not truncated
3. Get new key from: https://platform.openai.com/api-keys
4. Update `backend/.env`
5. Restart backend

---

## 🔄 Using Alternative LLM Providers

Instead of OpenAI, you can use free alternatives:

### Option A: Groq (Free, Fast)

```bash
# 1. Get free API key
# Visit: https://console.groq.com/keys

# 2. Update .env
echo "GROQ_API_KEY=gsk-..." >> backend/.env

# 3. Switch implementation
# (Contact project maintainer for details)
```

### Option B: Ollama (Free, Local, Offline)

```bash
# 1. Install Ollama
brew install ollama
# Or download: https://ollama.ai

# 2. Start Ollama
ollama run mistral
# Downloads model on first run

# 3. No .env changes needed
```

---

## 📦 Production Deployment

### Prerequisites for Deployment

Before deploying, have ready:
- OpenAI API key (or Groq/Ollama)
- GitHub/GitLab tokens (optional, for PR creation)
- Server with Node.js 18+
- Domain name (optional)

### Local Production Build

```bash
# 1. Build frontend
cd frontend
npm run build
# Creates: dist/ folder

# 2. Set production environment
cd ../backend
export NODE_ENV=production

# 3. Start backend (production mode)
npm start
# Or: NODE_ENV=production npm run dev

# Services running on:
# - Main API: http://localhost:3001
# - Analytics: http://localhost:3002
```

### Docker Deployment

```bash
# 1. Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-slim

WORKDIR /app

# Backend
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --production

# Frontend
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci --production && npm run build

# Copy source
COPY backend/ ./backend/
COPY frontend/dist/ ./backend/public/

EXPOSE 3001 3002

CMD ["node", "backend/server.js"]
EOF

# 2. Build image
docker build -t ai-debugger .

# 3. Run container
docker run -e OPENAI_API_KEY=sk-... -p 3001:3001 -p 3002:3002 ai-debugger
```

### Cloud Platforms

#### Heroku

```bash
# 1. Login to Heroku
heroku login

# 2. Create app
heroku create your-app-name

# 3. Set environment variables
heroku config:set OPENAI_API_KEY=sk-...

# 4. Deploy
git push heroku main

# 5. Open app
heroku open
```

#### AWS Lambda

```bash
# Deploy as serverless function
# Requires: AWS CLI configured

# Use: Serverless Framework
npm install -g serverless
serverless deploy

# Or: AWS SAM
sam build
sam deploy
```

#### DigitalOcean

```bash
# 1. Create Droplet (Node.js app)
# 2. SSH into droplet
ssh root@your-droplet-ip

# 3. Clone repo
git clone your-repo-url
cd ai-debugger-poc

# 4. Setup
cd backend && npm install
cd ../frontend && npm install && npm run build

# 5. Start with PM2 (production process manager)
npm install -g pm2
pm2 start backend/server.js --name "ai-debugger"
pm2 startup
```

---

## 📖 After Installation

Once running, proceed with:

1. **Read [README.md](./README.md)** - Complete project overview
2. **Test with [ERROR_TRACKING_GUIDE.md](./ERROR_TRACKING_GUIDE.md)** - Try features
3. **Explore [backend/](./backend/)** - Understand architecture
4. **Check [QUICKSTART.md](./QUICKSTART.md)** - Quick reference

---

## 🆘 Still Having Issues?

### Debug Steps

```bash
# 1. Check all services
curl http://localhost:3001/health 2>&1
curl http://localhost:3002/api/health 2>&1
curl -s http://localhost:5173 | head -10

# 2. Check logs
# Terminal running backend:
# Look for ✅ or ❌ messages

# 3. Check environment
echo $OPENAI_API_KEY
cat backend/.env

# 4. Test API key
curl -X POST https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $(grep OPENAI_API_KEY backend/.env | cut -d= -f2)" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-4-mini","messages":[{"role":"user","content":"test"}]}'

# Should work without 401 error
```

### Get Help

If stuck:
1. Check logs carefully - first error usually shows the problem
2. Review this document's troubleshooting section
3. Search existing issues on GitHub
4. Create new GitHub issue with:
   - Error message
   - What you did
   - Operating system
   - Node version
   - Exact error from logs

---

## ✅ Success Indicators

When everything is working:

✅ Backend terminal shows:
```
📊 AI Debugger Dashboard running on http://localhost:3002
🤖 AI Debugger running on http://localhost:3001
```

✅ Frontend terminal shows:
```
http://localhost:5173
```

✅ Browser at http://localhost:5173:
- Displays test page
- Has 6 colored error buttons
- Buttons are clickable

✅ Browser DevTools (F12) Console:
- No red errors
- Shows application messages
- Clicking button shows analysis

✅ Analytics at http://localhost:3002:
- Loads dashboard
- Shows empty tables initially
- Can see errors after triggering some

---

## 🎯 Next Steps

1. **Test the system**
   ```bash
   # http://localhost:5173 → Click 🔴 button
   ```

2. **Read the docs**
   - README.md - Full overview
   - ERROR_TRACKING_GUIDE.md - How to use
   - backend/ - Implementation details

3. **Make changes**
   - Edit files in backend/frontend
   - Changes auto-reload in dev mode
   - Test in browser

4. **Deploy**
   - Build for production: `npm run build`
   - Deploy to platform of choice
   - Set environment variables

5. **Continue development**
   - Add features
   - Improve LLM prompts
   - Add more error patterns
   - Integrate with monitoring tools

---

**Setup complete!** 🎉

You now have a fully functional AI Debugger system running locally.

Next: Read [README.md](./README.md) for complete project overview.
