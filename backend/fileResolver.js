/**
 * Resolve import paths to actual file system paths
 * Handles: relative imports, index files, .ts/.tsx/.js extensions, path aliases
 */

import fs from "fs";
import path from "path";

const EXTENSIONS = [".ts", ".tsx", ".js", ".jsx"];
const DEFAULT_FILES = ["index.ts", "index.tsx", "index.js", "index.jsx"];

/**
 * Resolve an import path to actual file path
 * @param {string} importPath - The import path (e.g., "./utils" or "../hooks/useAuth")
 * @param {string} fromFilePath - The file making the import (e.g., "src/App.tsx")
 * @param {string} projectRoot - Project root (e.g., "/home/user/project/frontend")
 * @returns {string|null} - Resolved file path or null if not found
 */
export function resolveImportPath(importPath, fromFilePath, projectRoot) {
  // Skip external packages
  if (!importPath.startsWith(".")) {
    return null;
  }

  // Get directory of the importing file
  const fromDir = path.dirname(path.join(projectRoot, fromFilePath));

  // Resolve relative path
  const resolvedPath = path.resolve(fromDir, importPath);

  // Try different extensions
  for (const ext of EXTENSIONS) {
    const filePath = resolvedPath + ext;
    if (fs.existsSync(filePath)) {
      return path.relative(projectRoot, filePath);
    }
  }

  // Try as directory with index file
  for (const indexFile of DEFAULT_FILES) {
    const indexPath = path.join(resolvedPath, indexFile);
    if (fs.existsSync(indexPath)) {
      return path.relative(projectRoot, indexPath);
    }
  }

  return null;
}

/**
 * Load a file and return its content
 * @param {string} filePath - Workspace-relative file path
 * @param {string} projectRoot - Project root
 * @returns {string|null} - File content or null if error
 */
export function loadFile(filePath, projectRoot) {
  try {
    const fullPath = path.join(projectRoot, filePath);

    // Security check: ensure path is within project
    if (!path.resolve(fullPath).startsWith(path.resolve(projectRoot))) {
      console.warn("❌ Path traversal attempt blocked:", filePath);
      return null;
    }

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const stat = fs.statSync(fullPath);

    // Ignore large files (> 50KB)
    if (stat.size > 50 * 1024) {
      console.warn("⚠️ File too large, skipping:", filePath);
      return null;
    }

    return fs.readFileSync(fullPath, "utf-8");
  } catch (err) {
    console.error(`❌ Error loading file ${filePath}:`, err.message);
    return null;
  }
}

/**
 * Get all dependencies from a file
 * @param {string} filePath - The file to analyze
 * @param {string} projectRoot - Project root
 * @param {Function} parseImportsFn - Function to parse imports from code
 * @returns {Array<{path: string, resolved: string}>}
 */
export function getFileDependencies(filePath, projectRoot, parseImportsFn) {
  const code = loadFile(filePath, projectRoot);
  if (!code) return [];

  const imports = parseImportsFn(code);

  return imports
    .map((importPath) => {
      const resolved = resolveImportPath(importPath, filePath, projectRoot);
      return {
        path: importPath,
        resolved,
      };
    })
    .filter((dep) => dep.resolved !== null);
}
