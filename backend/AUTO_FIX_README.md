# AI Debugger Auto-Fix System

## Overview

The auto-fix system automatically detects errors in your React application and applies code fixes with confidence scoring and optional PR generation.

## Architecture

### Components

1. **autoFixer.js** - Safe code modification
   - Applies code changes with confidence threshold checks
   - Creates automatic backups
   - Dry-run support for testing
   - Basic syntax validation

2. **gitService.js** - Git operations
   - Branch creation
   - Commit management
   - Push operations
   - Git status checking

3. **prGenerator.js** - PR/MR creation
   - GitHub PR generation
   - GitLab MR support
   - Formatted descriptions with metadata
   - Commit message generation

4. **autoFixOrchestrator.js** - Orchestration
   - Coordinates all auto-fix operations
   - Validates before applying
   - Handles dry-runs
   - Provides result summaries

## Usage

### 1. Trigger Error Analysis (Frontend Console)

When an error occurs, the AI debugger automatically analyzes it:

```javascript
// Check the console for analysis result
// 🤖 AI Debugger Analysis
//    Root Cause: ...
//    Confidence: 85%
//    Tip: Call window.__triggerAutoFix() to apply the fix!
```

### 2. Manual Auto-Fix Trigger

From browser console:

```javascript
// Dry-run (default - no files modified)
window.__triggerAutoFix()

// With options
window.__triggerAutoFix({
  autoDryRun: false,        // Actually apply changes
  createPR: true,           // Create GitHub PR
  gitPlatform: "github",
  prConfig: {
    token: "your-github-token",
    owner: "your-github-owner",
    repo: "your-repo-name"
  }
})
```

### 3. Backend API

#### Dry-Run Fix

```bash
curl -X POST http://localhost:3001/auto-fix \
  -H "Content-Type: application/json" \
  -d '{
    "analysis": { /* LLM analysis response */ },
    "filePath": "src/App.tsx",
    "autoDryRun": true
  }'
```

#### Apply Fix & Create PR

```bash
curl -X POST http://localhost:3001/auto-fix \
  -H "Content-Type: application/json" \
  -d '{
    "analysis": { /* LLM analysis response */ },
    "filePath": "src/App.tsx",
    "autoDryRun": false,
    "createPR": true,
    "gitPlatform": "github",
    "prConfig": {
      "token": "ghp_...",
      "owner": "your-owner",
      "repo": "your-repo"
    }
  }'
```

## Safety Features

### Confidence Threshold
- Default threshold: **80% confidence**
- Only auto-fixes high-confidence issues
- Lower confidence fixes require manual review

### Dry-Run Support
- Preview changes before applying
- Enabled by default
- No files modified in dry-run mode

### Automatic Backups
- Creates `.backup.{timestamp}` for each file
- Easy rollback if needed
- Tracks backup path for recovery

### Code Validation
- Syntax checking before applying
- Brace/parentheses matching
- Structure validation

## Configuration

### Environment Variables

```bash
# GitHub (for PR creation)
GITHUB_TOKEN=ghp_xxxxx
GITHUB_OWNER=your-owner

# GitLab (for MR creation)
GITLAB_TOKEN=glpat-xxxxx
GITLAB_PROJECT_ID=12345
GITLAB_URL=https://gitlab.com
```

### Confidence Scoring

Calculated based on:
- Response completeness (length checks)
- Code quality indicators
- Pattern detection
- Syntax validation

**Score = 0.5 + individual points (max 1.0)**

## PR/MR Details

### GitHub PR
- **Title**: Severity badge + error summary
- **Description**: Full analysis with code fix
- **Branch**: `ai-fix/{error-name}-{timestamp}`
- **Target**: `main` branch

### GitLab MR
- Same structure as GitHub
- Configured via GitLab API v4

### PR Content Includes
- Root cause analysis
- Confidence score
- Severity level
- Affected lines
- Related patterns
- Context summary
- React-specific issues

## Troubleshooting

### Fix Not Applied

```
❌ Reason: Confidence too low (42% < 80%). Skipping auto-fix.
```
→ Increase confidence threshold or review manually

### Git Operations Failed

```
⚠️  Not a git repo. Skipping PR creation.
```
→ Initialize git: `git init`

### Invalid Syntax

```
❌ Error: Invalid syntax in generated code: Mismatched braces
```
→ LLM generated invalid code, review manual fix

## Examples

### Example 1: Auto-Fix with Dry-Run

```javascript
// 1. Error occurs
// ❌ Cannot read property 'name' of undefined

// 2. Console shows analysis
// 🤖 AI Debugger Analysis
//    Root Cause: Null/undefined value accessed
//    Confidence: 92%

// 3. Call auto-fix (default dry-run)
window.__triggerAutoFix()

// 4. Preview changes in console
// 🔧 Auto-Fix Result
//    (DRY RUN - No files modified)
//    Changes: 3 lines
//    MODIFIED Line 15: + if (item?.name) {
```

### Example 2: Auto-Fix with PR

```javascript
// Apply fix + create GitHub PR
window.__triggerAutoFix({
  autoDryRun: false,
  createPR: true,
  gitPlatform: "github",
  prConfig: {
    token: process.env.GITHUB_TOKEN,
    owner: "my-org",
    repo: "my-app"
  }
})

// Result:
// ✅ PR Created: #42
// 🔗 https://github.com/my-org/my-app/pull/42
```

## Best Practices

1. **Always dry-run first**
   ```javascript
   window.__triggerAutoFix() // dry-run by default
   ```

2. **Review changes in console**
   - Check each modification
   - Verify against error analysis

3. **Use high-confidence fixes**
   - Only auto-apply confidence >= 80%
   - Manual review for lower confidence

4. **Create PRs for visibility**
   - Review automated PRs before merge
   - Tests still required before merge

5. **Monitor backups**
   - Keep backup files during testing
   - Delete after verification

## Limitations

- Single file fixes only (multiple file support in roadmap)
- TypeScript/JSX files only
- Requires git repository for PR creation
- GitHub/GitLab API token required for PR
- File size limit: 50KB per file
- Context limit: 100KB total

## Future Enhancements

- [ ] Multi-file fixes
- [ ] Bitbucket support
- [ ] Jira integration
- [ ] Automated PR merging
- [ ] CI/CD integration
- [ ] Custom validation rules
