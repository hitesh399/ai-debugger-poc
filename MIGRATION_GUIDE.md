# 🚀 Migration Guide - Moving to GitHub & New System

Guide for migrating AI Debugger POC to GitHub and continuing development on a new system.

---

## 📋 Pre-Migration Checklist

Before pushing to GitHub:

```
Code Quality:
[ ] All npm scripts working locally
[ ] No console errors on frontend
[ ] Backend API endpoints responding
[ ] TypeScript compilation clean
[ ] All tests passing locally

Cleanup:
[ ] No API keys in source code
[ ] No passwords/secrets in files
[ ] No debug code left in
[ ] No large temporary files
[ ] .gitignore properly configured

Documentation:
[ ] README.md complete
[ ] SETUP_GUIDE.md accurate
[ ] API documentation complete
[ ] Known issues documented
[ ] Contributors guide prepared

Git:
[ ] Committed all important files
[ ] Git history clean
[ ] No merge conflicts
[ ] Main branch ready
```

---

## ✅ Step 1: Final Local Verification

### Verify Everything Works

```bash
# Terminal 1: Test backend
cd backend
npm install
npm run dev
# Check for: "🤖 AI Debugger running on http://localhost:3001"

# Terminal 2: Test frontend
cd frontend
npm install
npm run dev
# Check for: "http://localhost:5173"

# Terminal 3: Test functionality
# Open: http://localhost:5173
# Click: Any error button
# Check: Browser console for analysis
```

### Verify File Structure

```bash
# Check critical files exist
ls -la backend/package.json
ls -la frontend/package.json
ls -la README.md
ls -la SETUP_GUIDE.md
ls -la DEVELOPMENT.md
ls -la DEPLOYMENT.md

# Check .gitignore
cat .gitignore | grep node_modules
cat .gitignore | grep .env
cat .gitignore | grep .ai-debugger-analytics
```

### Clean Before Migration

```bash
# Remove node_modules (they're huge, will be reinstalled)
cd backend && rm -rf node_modules package-lock.json
cd ../frontend && rm -rf node_modules package-lock.json

# Remove build outputs
cd frontend && rm -rf dist

# Remove analytics (local only)
rm -rf .ai-debugger-analytics/

# Remove any temp files
find . -name "*.bak" -delete
find . -name "*.log" -delete
find . -name ".DS_Store" -delete

# Verify .env not committed
ls -la backend/.env 2>/dev/null || echo "✓ .env not in repo (correct)"
```

---

## 🔐 Step 2: GitHub Setup

### Create Repository

**Option A: Personal GitHub**

1. Go to: **https://github.com/new**
2. Repository name: `ai-debugger-poc`
3. Description: `AI-powered debugging system for React + TypeScript`
4. Visibility: Choose Public or Private
5. Click: **Create repository**
6. Copy the HTTPS URL: `https://github.com/your-username/ai-debugger-poc.git`

**Option B: Organization Repository**

1. Go to: **https://github.com/orgs/your-org/repositories**
2. Click: **New repository**
3. Follow same steps as above

### Verify Credentials

```bash
# Check Git is configured
git config --global user.name
git config --global user.email

# If not set, configure
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Test GitHub access
ssh -T git@github.com
# Should output: "Hi your-username! You've successfully authenticated..."

# If SSH fails, use HTTPS instead:
# Replace git@github.com: with https://github.com/ in remote URL
```

---

## 📤 Step 3: Push to GitHub

### Initialize Git (if not already)

```bash
cd /path/to/ai-debugger-poc

# Check if already a git repo
git status
# If error "not a git repository": initialize first
git init
```

### Add Remote & Push

```bash
# Add GitHub as remote
git remote add origin https://github.com/your-username/ai-debugger-poc.git

# Create initial commit (if needed)
git add -A
git commit -m "Initial commit: AI Debugger POC complete

- Full error analysis pipeline
- React pattern detection
- LLM integration (OpenAI/Groq/Ollama)
- Auto-fix with confidence scoring
- GitHub/GitLab PR creation
- Analytics & metrics tracking
- Regression test suite
- Complete documentation"

# Push to GitHub
git branch -M main
git push -u origin main

# Verify
git remote -v
# Should show: origin https://github.com/your-username/ai-debugger-poc.git
```

### Create Release

```bash
# Tag the release
git tag -a v1.0.0 -m "Initial release of AI Debugger POC"

# Push tags
git push origin v1.0.0

# Create release on GitHub
# Go to: https://github.com/your-username/ai-debugger-poc/releases/new
# Tag: v1.0.0
# Title: AI Debugger POC v1.0.0
# Description: See README.md for full details
```

---

## 💻 Step 4: Clone on New System

### New System Setup

```bash
# Open terminal on new system
# Navigate to desired folder
cd ~/projects

# Clone repository
git clone https://github.com/your-username/ai-debugger-poc.git
cd ai-debugger-poc

# Verify clone
ls -la
# Should show: backend/ frontend/ README.md etc.
```

### Install Dependencies

```bash
# Backend
cd backend
npm install
# Wait for completion...

# Frontend
cd ../frontend
npm install
# Wait for completion...

# Verify
npm list | head -20
```

### Configure Environment

```bash
# Create .env from template
cd backend
cp .env.example .env

# Edit with your values
# Option 1: Nano
nano .env
# Option 2: VS Code
code .env

# Add real OpenAI API key:
# OPENAI_API_KEY=sk-your-actual-key-here

# Optional: Add GitHub/GitLab tokens
# GITHUB_TOKEN=ghp_...
# GITLAB_TOKEN=glpat_...

# Verify
cat .env | grep OPENAI_API_KEY
# Should show your key (not placeholder)
```

### Verify Setup

```bash
# Test backend
npm run dev
# Should start without errors

# Test frontend (in new terminal)
cd frontend && npm run dev
# Should start on http://localhost:5173

# Test in browser
# http://localhost:5173 → Click error button
# Check console for analysis
```

---

## 📚 Step 5: Documentation Transfer

### Verify All Docs Present

```bash
# Check documentation
ls -la *.md
# Should include:
# - README.md (main overview)
# - SETUP_GUIDE.md (installation)
# - DEVELOPMENT.md (contributing)
# - DEPLOYMENT.md (production)
# - ERROR_TRACKING_GUIDE.md (testing)
# - QUICKSTART.md (quick reference)
# - This file: MIGRATION_GUIDE.md
```

### GitHub Documentation Setup

On GitHub, create or update:

1. **README.md** - Already in repo
2. **Wiki** (optional)
   - Go to: **Settings → Features → Wiki**
   - Create pages for architecture details

3. **Issues & Discussions**
   - Go to: **Settings → Features**
   - Enable: Discussions, Issues

4. **.github/CONTRIBUTING.md**
   ```bash
   mkdir -p .github
   cp DEVELOPMENT.md .github/CONTRIBUTING.md
   git add .github/CONTRIBUTING.md
   git commit -m "docs: add contributing guide"
   git push
   ```

---

## 🔄 Step 6: Ongoing Workflow

### Daily Development

```bash
# Start day
git status
git pull origin main

# Make changes
# ... edit files ...

# Commit
git add -A
git commit -m "feat: description"

# Push
git push origin main
```

### Feature Branches

```bash
# For larger features
git checkout -b feature/feature-name

# Make changes
# ... edit files ...

# Commit
git add -A
git commit -m "feat: feature description"

# Push
git push origin feature/feature-name

# Create PR on GitHub
# Go to: https://github.com/your-username/ai-debugger-poc/compare
# Set: main ← feature/feature-name
# Create Pull Request
```

### Deploying to Production

```bash
# 1. Merge to main
git checkout main
git merge feature/feature-name
git push origin main

# 2. Tag release
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin v1.1.0

# 3. Deploy
# Go to production server
ssh user@prod-server
cd /app/ai-debugger-poc
git pull origin main
npm run build
pm2 restart ai-debugger
```

---

## 🚨 Switching Between Systems

### System A → System B

**Before leaving System A:**

```bash
# Make sure all changes committed
git status
# Should show: "On branch main, nothing to commit"

# Push everything
git push origin main

# Tag current state (optional)
git tag -a "system-a-final" -m "Final state on System A"
git push origin system-a-final
```

**On System B:**

```bash
# Clone fresh
git clone https://github.com/your-username/ai-debugger-poc.git
cd ai-debugger-poc

# See what's new
git log --oneline -10

# Setup as normal
cd backend && npm install
cd ../frontend && npm install

# Setup .env
cd backend && echo "OPENAI_API_KEY=sk-..." > .env

# Start developing
npm run dev
```

### Back to System A

```bash
# On System A
cd /path/to/ai-debugger-poc

# Pull latest changes
git pull origin main

# Check what changed
git log --oneline origin/main -5

# If local conflicts exist
git fetch origin
git rebase origin/main

# Continue working
npm run dev
```

---

## 📊 Monitoring Remote Repository

### Check Remote Status

```bash
# Fetch latest without merging
git fetch origin

# See commits ahead/behind
git log --oneline origin/main ^HEAD
# Shows commits on remote but not local

# See local commits not pushed
git log --oneline HEAD ^origin/main
# Shows commits you haven't pushed yet
```

### GitHub Web Monitoring

```
Visit: https://github.com/your-username/ai-debugger-poc

Monitor:
- Commits: /commits/main
- Issues: /issues
- Pull Requests: /pulls
- Network: /network (see all branches)
- Activity: /pulse (weekly stats)
- Insights: /insights (contributors, traffic, etc.)
```

---

## 🔄 Merging Updates Between Systems

### Scenario: System A Made Changes

```bash
# On System A
git add -A
git commit -m "feat: new feature"
git push origin feature/new-feature

# Create PR on GitHub manually

# On System B
git fetch origin
git checkout feature/new-feature
git pull origin feature/new-feature

# Test locally
npm run dev

# Merge to main (after testing)
git checkout main
git pull origin main
git merge feature/new-feature
git push origin main
```

### Scenario: Both Systems Made Changes

```bash
# Problem: Both made commits to main

# Solution: Use Pull Request workflow
# On System A
git checkout -b feature/system-a-changes
git add -A
git commit -m "feat: changes from system A"
git push origin feature/system-a-changes

# On GitHub: Create PR from feature/system-a-changes to main
# On System B: merge the PR
git fetch origin
git checkout main
git pull origin main

# Now in sync
```

---

## 🔐 Sensitive Data Management

### Never Commit

```bash
# DO NOT commit:
.env                    # API keys, secrets
.env.local              # Local config
.env.*.local            # Environment-specific
.ai-debugger-analytics/ # Local data

# Already in .gitignore:
node_modules/
dist/
.DS_Store
*.log
```

### If Accidentally Committed

```bash
# Option 1: Remove from git (keeps locally)
git rm --cached .env
git commit -m "Remove .env from tracking"
git push origin main

# Option 2: Rotate compromised keys
# 1. Generate new OpenAI API key
# 2. Update on all systems
# 3. Old key becomes invalid

# For production: Force rotate immediately!
```

---

## 📈 Growth Path

### Phase 1: Initial Migration
- ✅ Push to GitHub
- ✅ Clone on new system
- ✅ Setup .env
- ✅ Verify everything works

### Phase 2: Active Development
- [ ] Create feature branches
- [ ] Use pull requests for changes
- [ ] Keep documentation updated
- [ ] Regular commits and pushes

### Phase 3: Team Collaboration
- [ ] Invite collaborators
- [ ] Setup code review process
- [ ] Configure branch protection
- [ ] Implement CI/CD (GitHub Actions)

### Phase 4: Production
- [ ] Setup deployment pipeline
- [ ] Configure production environment
- [ ] Monitor remote instance
- [ ] Automated backups

---

## 🆘 Emergency Recovery

### Lost Local Changes

```bash
# Recover from GitHub
git fetch origin
git reset --hard origin/main
# ⚠️ Warning: This will discard all local changes!
```

### Wrong Branch Pushed

```bash
# Revert recent commits
git revert HEAD
git push origin main

# Or reset (only if not yet pulled by others)
git reset --hard HEAD~1
git push -f origin main
```

### Accidentally Deleted Files

```bash
# Restore from GitHub
git checkout origin/main -- path/to/file
git commit -m "Restore deleted file"
git push origin main
```

---

## 📞 Support & Troubleshooting

### Git Clone Issues

```bash
# "fatal: could not read Username"
# → Use HTTPS instead of SSH, or setup SSH keys

# "fatal: repository not found"
# → Verify URL is correct: git remote -v
# → Check access permissions (private repo?)
# → May need GitHub token for HTTPS
```

### Push Rejected

```bash
# "Updates were rejected because the remote contains work..."
# → Someone else pushed changes first
# Solution:
git fetch origin
git rebase origin/main
git push origin main

# Or if not critical:
git reset --hard origin/main
```

### NPM Install Issues After Clone

```bash
# Clear npm cache
npm cache clean --force

# Reinstall
rm -rf node_modules package-lock.json
npm install

# Or use npm ci (cleaner install)
npm ci
```

---

## ✅ Final Checklist

Before considering migration complete:

```
GitHub:
[ ] Repository created and accessible
[ ] All code pushed to main
[ ] Latest documentation in repo
[ ] Release tags created
[ ] README visible on repo home

New System:
[ ] Repository cloned successfully
[ ] npm install completed without errors
[ ] .env configured with real API key
[ ] Backend runs: npm run dev
[ ] Frontend runs: npm run dev
[ ] Can trigger errors in browser
[ ] Console shows AI analysis
[ ] Analytics dashboard accessible

Ongoing:
[ ] Changes committed and pushed
[ ] .gitignore working correctly
[ ] Documentation kept up to date
[ ] Git history clean and organized
[ ] Regular backups to GitHub
```

---

## 🎯 After Migration

### Next Steps

1. **Continue Development**
   - Create feature branches
   - Make improvements
   - Test thoroughly

2. **Deploy to Production**
   - Use DEPLOYMENT.md
   - Setup monitoring
   - Configure backups

3. **Invite Collaborators**
   - Add team members to repo
   - Setup code review process
   - Establish conventions

4. **Expand Features**
   - Add more error patterns
   - Integrate with other tools
   - Improve LLM prompts

---

## 📚 Quick Reference

### Essential Commands

```bash
# Status & Updates
git status
git pull origin main
git fetch origin

# Committing
git add -A
git commit -m "message"
git push origin main

# Branching
git checkout -b feature/name
git push origin feature/name

# Merging
git checkout main
git merge feature/name
git push origin main

# Troubleshooting
git log --oneline
git diff
git reset --hard origin/main
```

### Useful Links

- GitHub Repo: `https://github.com/your-username/ai-debugger-poc`
- GitHub Issues: `https://github.com/your-username/ai-debugger-poc/issues`
- GitHub Wiki: `https://github.com/your-username/ai-debugger-poc/wiki`

---

**Migration complete!** 🎉

Your AI Debugger POC is now on GitHub and ready for multi-system development.

Next: Start with [README.md](./README.md) for complete project overview on new system.
