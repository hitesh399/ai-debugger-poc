/**
 * Detect React-specific error patterns and anti-patterns
 * Used to enhance LLM context and confidence scoring
 */

export const REACT_PATTERNS = {
  HOOK_OUTSIDE_COMPONENT: "hooks_called_outside_component",
  HOOK_CONDITIONAL: "hooks_called_conditionally",
  STALE_CLOSURE: "stale_closure_in_effect",
  MISSING_DEPENDENCY: "missing_dependency_in_effect",
  KEY_PROP_MISSING: "missing_key_prop",
  INFINITE_RENDER: "infinite_render_loop",
  STATE_MUTATION: "direct_state_mutation",
  RENDER_DURING_RENDER: "render_called_during_render",
  UNHANDLED_ERROR_BOUNDARY: "error_not_caught_by_boundary",
  MEMORY_LEAK: "memory_leak_in_effect",
};

/**
 * Analyze code for React patterns
 * @param {string} code - Component code
 * @param {string} error - Error message
 * @returns {Array<{pattern: string, severity: string, hint: string}>}
 */
export function detectReactPatterns(code, error) {
  const detectedPatterns = [];

  // Check for hook calls
  if (code.includes("useState") || code.includes("useEffect") || code.includes("useContext")) {
    // Check if hooks are called inside conditionals
    if (isHookInsideConditional(code)) {
      detectedPatterns.push({
        pattern: REACT_PATTERNS.HOOK_CONDITIONAL,
        severity: "high",
        hint: "Hooks must not be called inside conditionals or loops",
      });
    }

    // Check for missing useEffect dependencies
    const missingDeps = findMissingDependencies(code);
    if (missingDeps.length > 0) {
      detectedPatterns.push({
        pattern: REACT_PATTERNS.MISSING_DEPENDENCY,
        severity: "high",
        hint: `Missing dependencies in useEffect: ${missingDeps.join(", ")}`,
      });
    }

    // Check for useEffect cleanup (potential memory leak)
    if (code.includes("useEffect") && !hasEffectCleanup(code)) {
      detectedPatterns.push({
        pattern: REACT_PATTERNS.MEMORY_LEAK,
        severity: "medium",
        hint: "useEffect may leak memory if subscriptions or timers are not cleaned up",
      });
    }
  }

  // Check for missing key props in lists
  if (hasMapWithoutKey(code)) {
    detectedPatterns.push({
      pattern: REACT_PATTERNS.KEY_PROP_MISSING,
      severity: "medium",
      hint: 'List items rendered with .map() should have a "key" prop',
    });
  }

  // Check for direct state mutations
  if (hasDirectStateMutation(code)) {
    detectedPatterns.push({
      pattern: REACT_PATTERNS.STATE_MUTATION,
      severity: "high",
      hint: "State should not be mutated directly. Use setState instead.",
    });
  }

  // Check for infinite renders based on error
  if (
    error.toLowerCase().includes("maximum") ||
    error.toLowerCase().includes("too much time")
  ) {
    detectedPatterns.push({
      pattern: REACT_PATTERNS.INFINITE_RENDER,
      severity: "critical",
      hint: "Infinite render loop detected. Check event handlers and useEffect dependencies.",
    });
  }

  // Check for null/undefined in render
  if (error.toLowerCase().includes("cannot read") || error.toLowerCase().includes("undefined")) {
    detectedPatterns.push({
      pattern: "null_undefined_render",
      severity: "high",
      hint: "Null/undefined value being accessed. Add null checks or optional chaining.",
    });
  }

  return detectedPatterns;
}

/**
 * Check if hooks are used inside conditionals
 */
function isHookInsideConditional(code) {
  const hookRegex = /(useState|useEffect|useContext|useCallback|useMemo|useRef)\s*\(/g;
  const ifRegex = /if\s*\(/g;

  const lines = code.split("\n");
  let conditionalDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Count conditional depth
    if (line.includes("if") && line.includes("(")) {
      conditionalDepth++;
    }
    if (line.includes("}") && conditionalDepth > 0) {
      conditionalDepth--;
    }

    // Check if hook is called inside conditional
    if (conditionalDepth > 0 && hookRegex.test(line)) {
      return true;
    }
  }

  return false;
}

/**
 * Find potential missing useEffect dependencies
 */
function findMissingDependencies(code) {
  const missing = [];

  // Simple regex: useEffect with empty dependency array and variable usage
  const emptyDepRegex = /useEffect\s*\(\s*\(\s*\)\s*=>\s*{([^}]+)}/;
  const match = code.match(emptyDepRegex);

  if (match) {
    const effectBody = match[1];
    // Check for common variable patterns that might be missing
    const varPatterns = /\${\w+}|\b\w+\.\w+/g;
    const vars = effectBody.match(varPatterns) || [];
    if (vars.length > 0) {
      missing.push(...vars.slice(0, 3)); // First 3 variables
    }
  }

  return [...new Set(missing)];
}

/**
 * Check if useEffect has cleanup function
 */
function hasEffectCleanup(code) {
  return /useEffect\s*\([^)]*\)\s*=>\s*{[\s\S]*?return\s*\(\s*\)\s*=>/m.test(code);
}

/**
 * Check for .map() without key prop
 */
function hasMapWithoutKey(code) {
  return /\.map\s*\(\s*\([^)]*\)\s*=>\s*<(?!Fragment)[\w\.]+[^>]*\/?>/.test(code);
}

/**
 * Check for direct state mutations
 */
function hasDirectStateMutation(code) {
  // Check patterns like state.property = value
  return /\bstate\.\w+\s*=/m.test(code) || /\bthis\.state\.\w+\s*=/m.test(code);
}

/**
 * Create React-specific prompt enhancement
 */
export function getReactPromptAddition(patterns) {
  if (patterns.length === 0) return "";

  const patternList = patterns.map((p) => `- ${p.pattern}: ${p.hint}`).join("\n");

  return `\nIMPORTANT - React Patterns Detected:
${patternList}

Please consider these React-specific issues when formulating your fix.`;
}
