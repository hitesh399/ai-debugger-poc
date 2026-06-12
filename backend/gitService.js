/**
 * Git operations for AI debugger
 * Handles branching, committing, and PR creation
 */

import { execSync } from "child_process";

/**
 * Check if directory is a git repository
 */
export function isGitRepo(projectRoot) {
  try {
    execSync("git rev-parse --git-dir", { cwd: projectRoot, stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get current git branch
 */
export function getCurrentBranch(projectRoot) {
  try {
    return execSync("git rev-parse --abbrev-ref HEAD", {
      cwd: projectRoot,
      encoding: "utf-8",
    }).trim();
  } catch (err) {
    return null;
  }
}

/**
 * Create a new branch for the fix
 */
export function createFixBranch(projectRoot, errorName) {
  try {
    const branchName = `ai-fix/${errorName
      .toLowerCase()
      .replace(/\s+/g, "-")
      .slice(0, 30)}-${Date.now()}`;

    execSync(`git checkout -b ${branchName}`, { cwd: projectRoot });

    return { success: true, branchName };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Stage and commit changes
 */
export function commitChanges(projectRoot, message, files = ["."], author = null) {
  try {
    // Stage files
    if (files.length > 0) {
      files.forEach((file) => {
        execSync(`git add "${file}"`, { cwd: projectRoot });
      });
    } else {
      execSync("git add .", { cwd: projectRoot });
    }

    // Build commit command
    let commitCmd = `git commit -m "${message}"`;
    if (author) {
      commitCmd += ` --author "${author}"`;
    }

    execSync(commitCmd, { cwd: projectRoot });

    // Get commit hash
    const hash = execSync("git rev-parse HEAD", {
      cwd: projectRoot,
      encoding: "utf-8",
    }).trim();

    return { success: true, message, hash };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Push branch to remote
 */
export function pushBranch(projectRoot, branchName, remote = "origin") {
  try {
    execSync(`git push ${remote} ${branchName}`, { cwd: projectRoot });
    return { success: true, branchName };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Get repo remote URL
 */
export function getRemoteUrl(projectRoot, remote = "origin") {
  try {
    const url = execSync(`git config --get remote.${remote}.url`, {
      cwd: projectRoot,
      encoding: "utf-8",
    }).trim();
    return url;
  } catch {
    return null;
  }
}

/**
 * Get recent commits
 */
export function getRecentCommits(projectRoot, count = 5) {
  try {
    const output = execSync(
      `git log --oneline -${count}`,
      { cwd: projectRoot, encoding: "utf-8" }
    );
    return output
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        const [hash, ...rest] = line.split(" ");
        return { hash, message: rest.join(" ") };
      });
  } catch (err) {
    return [];
  }
}

/**
 * Check git status
 */
export function getGitStatus(projectRoot) {
  try {
    const status = execSync("git status --porcelain", {
      cwd: projectRoot,
      encoding: "utf-8",
    });

    return {
      hasChanges: status.trim().length > 0,
      output: status,
    };
  } catch (err) {
    return { hasChanges: false, output: "", error: err.message };
  }
}

/**
 * Discard all changes
 */
export function discardChanges(projectRoot) {
  try {
    execSync("git checkout .", { cwd: projectRoot });
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
