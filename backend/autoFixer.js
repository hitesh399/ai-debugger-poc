/**
 * Safe code auto-fixer
 * Applies fixes only above confidence threshold with backup & dry-run support
 */

import fs from "fs";
import path from "path";

const CONFIDENCE_THRESHOLD = 0.8; // Only auto-fix if confidence >= 80%

/**
 * Apply fix to file
 * @param {object} options
 * @returns {object} - { success, backup, changes, error }
 */
export async function applyFix(options) {
  const {
    filePath,
    projectRoot,
    fix: codeChange,
    confidence,
    dryRun = true,
    createBackup = true,
  } = options;

  const result = {
    success: false,
    backup: null,
    changes: [],
    error: null,
  };

  try {
    // Confidence check
    if (confidence < CONFIDENCE_THRESHOLD) {
      result.error = `Confidence too low (${(confidence * 100).toFixed(0)}% < ${CONFIDENCE_THRESHOLD * 100}%). Skipping auto-fix.`;
      return result;
    }

    const fullPath = path.join(projectRoot, filePath);

    // Security check
    if (!path.resolve(fullPath).startsWith(path.resolve(projectRoot))) {
      result.error = "Path traversal detected. File outside project.";
      return result;
    }

    // Read original file
    if (!fs.existsSync(fullPath)) {
      result.error = `File not found: ${filePath}`;
      return result;
    }

    const originalCode = fs.readFileSync(fullPath, "utf-8");

    // Create backup
    if (createBackup) {
      const backupPath = `${fullPath}.backup.${Date.now()}`;
      fs.writeFileSync(backupPath, originalCode);
      result.backup = backupPath;
    }

    // Apply changes
    const newCode = applyChanges(originalCode, codeChange);

    if (newCode === originalCode) {
      result.error = "No changes detected after applying fix";
      return result;
    }

    result.changes = diffLines(originalCode, newCode);

    // Dry run - don't actually write
    if (dryRun) {
      result.success = true;
      result.changes.forEach((change) => {
        console.log(`  ${change.type} Line ${change.line}: ${change.content}`);
      });
      return result;
    }

    // Write fix
    fs.writeFileSync(fullPath, newCode, "utf-8");
    result.success = true;
  } catch (err) {
    result.error = err.message;
  }

  return result;
}

/**
 * Apply code changes using smart string replacement
 */
function applyChanges(originalCode, codeChange) {
  // Try exact match first
  if (originalCode.includes(codeChange)) {
    return originalCode;
  }

  // Try to find similar patterns and replace
  // This handles cases where LLM returns slightly different formatting

  // Extract function/component names from the fix
  const funcNameMatch = codeChange.match(/(?:function|const)\s+(\w+)/);
  if (!funcNameMatch) return originalCode;

  const funcName = funcNameMatch[1];

  // Find the original function
  const origFuncRegex = new RegExp(
    `(?:export\\s+)?(?:function|const)\\s+${funcName}[^{]*{[^}]*(?:{[^}]*}[^}]*)*}`
  );
  const match = originalCode.match(origFuncRegex);

  if (!match) return originalCode;

  // Replace the old function with the new one
  return originalCode.replace(match[0], codeChange);
}

/**
 * Calculate line-by-line diff
 */
function diffLines(original, modified) {
  const origLines = original.split("\n");
  const modLines = modified.split("\n");
  const changes = [];

  const minLen = Math.min(origLines.length, modLines.length);

  for (let i = 0; i < minLen; i++) {
    if (origLines[i] !== modLines[i]) {
      changes.push({
        type: "modified",
        line: i + 1,
        original: origLines[i],
        content: modLines[i],
      });
    }
  }

  // Handle additions
  if (modLines.length > origLines.length) {
    for (let i = minLen; i < modLines.length; i++) {
      changes.push({
        type: "added",
        line: i + 1,
        content: modLines[i],
      });
    }
  }

  // Handle deletions
  if (origLines.length > modLines.length) {
    for (let i = minLen; i < origLines.length; i++) {
      changes.push({
        type: "deleted",
        line: i + 1,
        content: origLines[i],
      });
    }
  }

  return changes;
}

/**
 * Validate code syntax (basic check)
 */
export function validateCodeSyntax(code) {
  try {
    // Check for basic syntax errors
    if (!code.trim()) return { valid: false, error: "Empty code" };

    // Check for common issues
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;

    if (openBraces !== closeBraces) {
      return { valid: false, error: "Mismatched braces" };
    }

    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;

    if (openParens !== closeParens) {
      return { valid: false, error: "Mismatched parentheses" };
    }

    return { valid: true };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

/**
 * Restore from backup
 */
export function restoreFromBackup(backupPath, originalPath) {
  try {
    if (!fs.existsSync(backupPath)) {
      return { success: false, error: "Backup not found" };
    }

    const backupContent = fs.readFileSync(backupPath, "utf-8");
    fs.writeFileSync(originalPath, backupContent, "utf-8");
    fs.unlinkSync(backupPath);

    return { success: true, message: "Restored from backup" };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
