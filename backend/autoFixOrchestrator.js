/**
 * Auto-fix orchestrator
 * Coordinates auto-fix, git operations, and PR creation
 */

import { applyFix, validateCodeSyntax } from "./autoFixer.js";
import {
  isGitRepo,
  getCurrentBranch,
  createFixBranch,
  commitChanges,
  pushBranch,
  getRemoteUrl,
} from "./gitService.js";
import {
  generatePRDescription,
  generatePRTitle,
  generateCommitMessage,
  createGitHubPR,
  createGitLabMR,
  formatPRResponse,
} from "./prGenerator.js";

/**
 * Execute auto-fix with optional PR creation
 */
export async function executeAutoFix(options) {
  const {
    analysis,
    filePath,
    projectRoot,
    autoDryRun = true, // Always dry-run by default
    createPR = false,
    gitPlatform = "github", // github or gitlab
    prConfig = {}, // { token, owner, repo } for GitHub or { token, projectId }
  } = options;

  const result = {
    fixApplied: false,
    dryRun: autoDryRun,
    fixResult: null,
    gitResult: null,
    prResult: null,
    error: null,
  };

  try {
    // Step 1: Validate code syntax
    const syntaxCheck = validateCodeSyntax(analysis.code);
    if (!syntaxCheck.valid) {
      result.error = `Invalid syntax in generated code: ${syntaxCheck.error}`;
      return result;
    }

    // Step 2: Apply fix (with dry-run first if enabled)
    console.log(`\n📝 Applying fix to ${filePath}...`);
    console.log(`   Confidence: ${(analysis.confidence * 100).toFixed(0)}%`);
    console.log(`   Dry Run: ${autoDryRun}`);

    const fixResult = await applyFix({
      filePath,
      projectRoot,
      fix: analysis.code,
      confidence: analysis.confidence,
      dryRun: autoDryRun,
      createBackup: true,
    });

    result.fixResult = fixResult;

    if (!fixResult.success) {
      result.error = fixResult.error;
      return result;
    }

    result.fixApplied = true;

    if (autoDryRun) {
      console.log("✅ Dry-run completed. Changes would be:\n");
      fixResult.changes.forEach((change) => {
        console.log(`   ${change.type.toUpperCase()} Line ${change.line}`);
      });
      result.message = "Dry-run completed. Review changes above and run with autoDryRun=false to apply.";
      return result;
    }

    // Step 3: Git operations (only if not dry-run)
    if (!isGitRepo(projectRoot)) {
      console.warn("⚠️  Not a git repo. Skipping PR creation.");
      return result;
    }

    if (createPR) {
      console.log("\n🔄 Setting up Git for PR...");

      const currentBranch = getCurrentBranch(projectRoot);
      console.log(`   Current branch: ${currentBranch}`);

      // Create fix branch
      const branchResult = createFixBranch(projectRoot, analysis.rootCause);
      if (!branchResult.success) {
        console.warn("⚠️  Failed to create fix branch:", branchResult.error);
        result.gitResult = branchResult;
        return result;
      }

      result.gitResult = branchResult;
      console.log(`   ✅ Created branch: ${branchResult.branchName}`);

      // Commit changes
      const commitMsg = generateCommitMessage(analysis);
      const commitResult = commitChanges(projectRoot, commitMsg, [filePath]);

      if (!commitResult.success) {
        console.warn("⚠️  Failed to commit:", commitResult.error);
        return result;
      }

      console.log(`   ✅ Committed: ${commitResult.hash.slice(0, 7)}`);

      // Push branch
      const pushResult = pushBranch(projectRoot, branchResult.branchName);
      if (!pushResult.success) {
        console.warn("⚠️  Failed to push:", pushResult.error);
        return result;
      }

      console.log(`   ✅ Pushed to origin`);

      // Create PR
      console.log("\n📤 Creating pull request...");

      const prTitle = generatePRTitle(analysis.rootCause, analysis.severity);
      const prBody = generatePRDescription(analysis);

      let prResult;

      if (gitPlatform === "github") {
        prResult = await createGitHubPR({
          owner: prConfig.owner,
          repo: prConfig.repo,
          title: prTitle,
          body: prBody,
          head: branchResult.branchName,
          base: "main",
          token: prConfig.token,
        });
      } else if (gitPlatform === "gitlab") {
        prResult = await createGitLabMR({
          projectId: prConfig.projectId,
          title: prTitle,
          description: prBody,
          sourceBranch: branchResult.branchName,
          targetBranch: "main",
          token: prConfig.token,
          gitlabUrl: prConfig.gitlabUrl,
        });
      } else {
        throw new Error(`Unknown git platform: ${gitPlatform}`);
      }

      result.prResult = formatPRResponse(prResult, gitPlatform);

      if (result.prResult.success) {
        console.log(`✅ ${result.prResult.message}`);
        console.log(`   URL: ${result.prResult.url}`);
      } else {
        console.error(`❌ ${result.prResult.message}`);
      }
    }
  } catch (err) {
    result.error = err.message;
    console.error("❌ Auto-fix failed:", err);
  }

  return result;
}

/**
 * Create a summary of the auto-fix result
 */
export function summarizeAutoFixResult(result) {
  const lines = [];

  lines.push("\n=== AUTO-FIX RESULT ===\n");

  if (result.error) {
    lines.push(`❌ Error: ${result.error}\n`);
    return lines.join("");
  }

  if (!result.fixApplied) {
    lines.push("⚠️  Fix was not applied\n");
    if (result.fixResult?.error) {
      lines.push(`   Reason: ${result.fixResult.error}\n`);
    }
    return lines.join("");
  }

  lines.push("✅ Fix Applied\n");

  if (result.dryRun) {
    lines.push("   (DRY RUN - No files modified)\n");
  } else {
    lines.push(`   Backup: ${result.fixResult.backup}\n`);
    lines.push(`   Changes: ${result.fixResult.changes.length} lines\n`);
  }

  if (result.gitResult?.success) {
    lines.push(`\n✅ Git Branch Created: ${result.gitResult.branchName}\n`);
  }

  if (result.prResult?.success) {
    lines.push(`\n✅ PR Created: #${result.prResult.id}\n`);
    lines.push(`   ${result.prResult.url}\n`);
  }

  return lines.join("");
}
