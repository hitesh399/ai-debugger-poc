/**
 * Build multi-file context by loading main file + dependencies
 * Avoids circular dependencies and limits context size
 */

import { getFileDependencies, loadFile } from "./fileResolver.js";
import { parseImports } from "./importParser.js";

/**
 * Build context from main file + related files
 * @param {string} mainFilePath - The error origin file (e.g., "src/App.tsx")
 * @param {string} projectRoot - Project root path
 * @param {object} options - Configuration
 * @returns {Promise<{files: Array, totalSize: number, depth: number}>}
 */
export async function buildContext(mainFilePath, projectRoot, options = {}) {
  const {
    maxFiles = 3, // Main file + 2 dependencies
    maxDepth = 2,
    maxTotalSize = 100 * 1024, // 100KB
  } = options;

  const files = [];
  const visited = new Set();
  let totalSize = 0;

  async function loadFileRecursive(filePath, depth = 0) {
    // Stop conditions
    if (depth > maxDepth) return;
    if (files.length >= maxFiles) return;
    if (totalSize > maxTotalSize) return;
    if (visited.has(filePath)) return;

    visited.add(filePath);

    const code = loadFile(filePath, projectRoot);
    if (!code) return;

    const size = Buffer.byteLength(code, "utf-8");
    totalSize += size;

    files.push({
      path: filePath,
      content: code,
      size,
      depth,
    });

    // Don't load dependencies at max depth
    if (depth >= maxDepth) return;

    // Get dependencies of this file
    const deps = getFileDependencies(filePath, projectRoot, parseImports);

    // Load first 2 dependencies only
    for (const dep of deps.slice(0, 2)) {
      if (dep.resolved && !visited.has(dep.resolved)) {
        await loadFileRecursive(dep.resolved, depth + 1);
      }
    }
  }

  await loadFileRecursive(mainFilePath, 0);

  return {
    files,
    totalSize,
    depth: Math.max(...files.map((f) => f.depth), 0),
  };
}

/**
 * Format context for LLM
 * @param {Array} files - Array of file objects from buildContext
 * @returns {string} - Formatted context string
 */
export function formatContextForLLM(files) {
  if (files.length === 0) {
    return "// No files found";
  }

  return files
    .map((file, idx) => {
      const indent = "  ".repeat(file.depth);
      const header = `${indent}📄 File: ${file.path} (${(file.size / 1024).toFixed(1)}KB)`;
      const separator = "─".repeat(60);
      return `${header}\n${separator}\n${file.content}\n`;
    })
    .join("\n");
}

/**
 * Create a summary of loaded files
 * @param {Array} files - Array of file objects
 * @returns {object} - Summary object
 */
export function getContextSummary(files) {
  return {
    fileCount: files.length,
    totalSize: files.reduce((sum, f) => sum + f.size, 0),
    depth: Math.max(...files.map((f) => f.depth), 0),
    mainFile: files[0]?.path || null,
    dependencies: files.slice(1).map((f) => f.path),
  };
}
