/**
 * Error classification system
 * Categorizes errors by type, severity, and pattern
 */

export const ERROR_CATEGORIES = {
  RUNTIME: "runtime",
  TYPE: "type",
  REACT: "react",
  ASYNC: "async",
  MEMORY: "memory",
  LOGIC: "logic",
  NETWORK: "network",
  UNKNOWN: "unknown",
};

export const ERROR_PATTERNS = {
  NULL_UNDEFINED: /null|undefined|cannot read|cannot access/i,
  TYPE_ERROR: /is not a function|is not iterable|is not defined/i,
  SYNTAX: /unexpected token|syntax error|parsing error/i,
  ASYNC: /async|promise|await|fetch|then|catch/i,
  MEMORY: /out of memory|heap|memory leak|maximum call stack/i,
  REACT_HOOK: /hooks|usestate|useeffect|usecontext/i,
  INFINITE_LOOP: /too much recursion|maximum|infinite/i,
  NETWORK: /fetch|http|request|socket|connection/i,
  IMPORT: /cannot find module|not found|module resolution/i,
};

/**
 * Classify an error
 */
export function classifyError(error, stack, code) {
  const errorStr = (error + stack + code).toLowerCase();
  const category = determineCategory(errorStr);
  const patterns = detectPatterns(errorStr);
  const severity = determineSeverity(error, patterns);

  return {
    category,
    patterns,
    severity,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Determine primary error category
 */
function determineCategory(errorStr) {
  if (ERROR_PATTERNS.REACT_HOOK.test(errorStr)) return ERROR_CATEGORIES.REACT;
  if (ERROR_PATTERNS.TYPE_ERROR.test(errorStr)) return ERROR_CATEGORIES.TYPE;
  if (ERROR_PATTERNS.ASYNC.test(errorStr)) return ERROR_CATEGORIES.ASYNC;
  if (ERROR_PATTERNS.MEMORY.test(errorStr)) return ERROR_CATEGORIES.MEMORY;
  if (ERROR_PATTERNS.NETWORK.test(errorStr)) return ERROR_CATEGORIES.NETWORK;
  if (ERROR_PATTERNS.NULL_UNDEFINED.test(errorStr)) return ERROR_CATEGORIES.RUNTIME;
  if (ERROR_PATTERNS.SYNTAX.test(errorStr)) return ERROR_CATEGORIES.TYPE;

  return ERROR_CATEGORIES.UNKNOWN;
}

/**
 * Detect all matching patterns
 */
function detectPatterns(errorStr) {
  return Object.entries(ERROR_PATTERNS)
    .filter(([_, pattern]) => pattern.test(errorStr))
    .map(([name, _]) => name);
}

/**
 * Determine error severity
 */
function determineSeverity(error, patterns) {
  if (patterns.includes("MEMORY") || patterns.includes("INFINITE_LOOP")) {
    return "critical";
  }
  if (patterns.includes("NULL_UNDEFINED") || patterns.includes("TYPE_ERROR")) {
    return "high";
  }
  if (patterns.includes("ASYNC") || patterns.includes("NETWORK")) {
    return "medium";
  }

  return "low";
}

/**
 * Create error summary for storage
 */
export function createErrorSummary(errorPayload, analysis) {
  const classification = classifyError(errorPayload.error, errorPayload.stack, "");

  return {
    id: generateErrorId(),
    error: errorPayload.error,
    filePath: errorPayload.filePath,
    stack: errorPayload.stack?.split("\n")[0], // First line only
    classification,
    analysis: {
      rootCause: analysis.rootCause,
      confidence: analysis.confidence,
      severity: analysis.severity,
      reactPatterns: analysis.reactPatterns || [],
    },
    autoFixApplied: false,
    fixConfidence: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Generate unique error ID
 */
function generateErrorId() {
  return `error_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Group errors by category
 */
export function groupErrorsByCategory(errors) {
  return errors.reduce((groups, error) => {
    const category = error.classification?.category || ERROR_CATEGORIES.UNKNOWN;
    if (!groups[category]) groups[category] = [];
    groups[category].push(error);
    return groups;
  }, {});
}

/**
 * Find similar errors
 */
export function findSimilarErrors(error, errors, threshold = 0.8) {
  return errors.filter((e) => {
    const similarity = calculateSimilarity(error.error, e.error);
    return similarity >= threshold && e.id !== error.id;
  });
}

/**
 * Calculate string similarity (Levenshtein-based)
 */
function calculateSimilarity(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = Array(len2 + 1)
    .fill(null)
    .map(() => Array(len1 + 1).fill(0));

  for (let i = 0; i <= len1; i++) matrix[0][i] = i;
  for (let j = 0; j <= len2; j++) matrix[j][0] = j;

  for (let j = 1; j <= len2; j++) {
    for (let i = 1; i <= len1; i++) {
      matrix[j][i] =
        str1[i - 1] === str2[j - 1]
          ? matrix[j - 1][i - 1]
          : Math.min(
              matrix[j - 1][i - 1] + 1,
              matrix[j][i - 1] + 1,
              matrix[j - 1][i] + 1
            );
    }
  }

  const distance = matrix[len2][len1];
  const maxLen = Math.max(len1, len2);
  return 1 - distance / maxLen;
}
