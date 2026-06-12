/**
 * Parse ES6 imports/exports from code
 * Handles: default imports, named imports, re-exports, dynamic imports
 */

export function parseImports(code) {
  const imports = [];

  // Match: import x from "path"
  // import { x, y } from "path"
  // import * as x from "path"
  const importRegex =
    /import\s+(?:{[^}]*}|[^'"\s]+|\*\s+as\s+\w+)\s+from\s+['"]([^'"]+)['"]/g;

  let match;
  while ((match = importRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (!importPath.startsWith("react") && !importPath.includes("node_modules")) {
      imports.push(importPath);
    }
  }

  // Match: import("path") for dynamic imports
  const dynamicRegex = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((match = dynamicRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (!importPath.startsWith("react") && !importPath.includes("node_modules")) {
      imports.push(importPath);
    }
  }

  // Match: export { x } from "path"
  const reexportRegex = /export\s+{[^}]*}\s+from\s+['"]([^'"]+)['"]/g;
  while ((match = reexportRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (!importPath.startsWith("react") && !importPath.includes("node_modules")) {
      imports.push(importPath);
    }
  }

  // Remove duplicates
  return [...new Set(imports)];
}

/**
 * Extract named imports from an import statement
 * Example: import { foo, bar } from "./util"
 * Returns: ["foo", "bar"]
 */
export function extractNamedImports(code, importPath) {
  const regex = new RegExp(
    `import\\s+{([^}]*)}\\s+from\\s+['"]${importPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}['"]`
  );
  const match = code.match(regex);
  if (!match) return [];
  return match[1].split(",").map((s) => s.trim());
}

/**
 * Find where a variable/function is defined in code
 * Returns line number or null
 */
export function findDefinition(code, name) {
  const lines = code.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Match: export function foo, export const foo, function foo, const foo, etc
    if (
      new RegExp(`(export\\s+)?(function|const|let|var|class|interface)\\s+${name}\\b`).test(
        line
      )
    ) {
      return { line: i + 1, code: line };
    }
  }
  return null;
}
