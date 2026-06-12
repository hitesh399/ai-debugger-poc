/**
 * Error replay system
 * Allows replaying stored errors for testing and validation
 */

import { getAllErrors, getErrorsByCategory } from "./analyticsEngine.js";
import { analyzeError } from "./analyze.js";

/**
 * Replay an error from history
 */
export async function replayError(errorId, analyticsPath) {
  const errors = getAllErrors(analyticsPath);
  const error = errors.find((e) => e.id === errorId);

  if (!error) {
    return { success: false, error: "Error not found" };
  }

  return await replayErrorData({
    error: error.error,
    stack: error.stack,
    filePath: error.filePath,
  });
}

/**
 * Replay all errors in a category
 */
export async function replayCategoryErrors(category, analyticsPath) {
  const errors = getErrorsByCategory(category, analyticsPath);
  const results = [];

  for (const error of errors) {
    const result = await replayErrorData({
      error: error.error,
      stack: error.stack,
      filePath: error.filePath,
    });

    results.push({
      errorId: error.id,
      originalAnalysis: error.analysis,
      newAnalysis: result.analysis,
      consistent: compareAnalyses(error.analysis, result.analysis),
    });
  }

  return results;
}

/**
 * Replay error data through analysis pipeline
 */
export async function replayErrorData(errorPayload) {
  try {
    const analysis = await analyzeError(errorPayload);

    return {
      success: true,
      originalPayload: errorPayload,
      analysis,
      replayedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      success: false,
      error: err.message,
      originalPayload: errorPayload,
    };
  }
}

/**
 * Test fix consistency
 * Check if the same error produces the same fix
 */
export async function testFixConsistency(errorId, analyticsPath, testCount = 3) {
  const errors = getAllErrors(analyticsPath);
  const originalError = errors.find((e) => e.id === errorId);

  if (!originalError) {
    return { success: false, error: "Error not found" };
  }

  const results = [];

  for (let i = 0; i < testCount; i++) {
    const result = await replayErrorData({
      error: originalError.error,
      stack: originalError.stack,
      filePath: originalError.filePath,
    });

    results.push({
      iteration: i + 1,
      success: result.success,
      analysis: result.analysis,
      consistent: compareAnalyses(originalError.analysis, result.analysis),
    });
  }

  const allConsistent = results.every((r) => r.consistent);

  return {
    errorId,
    testCount,
    results,
    allConsistent,
    consistency: allConsistent ? "100%" : `${(results.filter((r) => r.consistent).length / testCount * 100).toFixed(0)}%`,
  };
}

/**
 * Compare two analysis results for consistency
 */
function compareAnalyses(analysis1, analysis2) {
  if (!analysis2 || !analysis1) return false;

  // Compare confidence (within 10% tolerance)
  const confidenceDiff = Math.abs(analysis1.confidence - analysis2.confidence);
  if (confidenceDiff > 0.1) return false;

  // Compare severity
  if (analysis1.severity !== analysis2.severity) return false;

  // Compare root cause similarity (first 50 chars)
  const cause1 = analysis1.rootCause?.slice(0, 50) || "";
  const cause2 = analysis2.rootCause?.slice(0, 50) || "";

  return cause1.includes(cause2.slice(0, 30)) || cause2.includes(cause1.slice(0, 30));
}

/**
 * Generate regression test suite from errors
 */
export function generateRegressionSuite(analyticsPath, minConfidence = 0.8) {
  const errors = getAllErrors(analyticsPath);

  const testCases = errors
    .filter((e) => e.analysis.confidence >= minConfidence && e.autoFixApplied)
    .map((error) => ({
      id: error.id,
      name: `Test: ${error.classification?.category}/${error.error.slice(0, 50)}`,
      errorPayload: {
        error: error.error,
        stack: error.stack,
        filePath: error.filePath,
      },
      expectedAnalysis: {
        severity: error.analysis.severity,
        confidence: error.analysis.confidence,
        category: error.classification?.category,
      },
      expectedFix: {
        applied: true,
        confidence: error.fixConfidence,
      },
    }));

  return {
    suiteId: `regression_${Date.now()}`,
    testCases,
    totalTests: testCases.length,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Run regression test suite
 */
export async function runRegressionSuite(testSuite) {
  const results = [];

  for (const testCase of testSuite.testCases) {
    try {
      const analysis = await replayErrorData(testCase.errorPayload);

      const passed =
        analysis.success &&
        analysis.analysis.severity === testCase.expectedAnalysis.severity &&
        Math.abs(analysis.analysis.confidence - testCase.expectedAnalysis.confidence) < 0.1;

      results.push({
        testId: testCase.id,
        testName: testCase.name,
        passed,
        expected: testCase.expectedAnalysis,
        actual: passed ? analysis.analysis : null,
        error: !passed ? analysis.error : null,
      });
    } catch (err) {
      results.push({
        testId: testCase.id,
        testName: testCase.name,
        passed: false,
        error: err.message,
      });
    }
  }

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;

  return {
    suiteId: testSuite.suiteId,
    passed,
    total,
    passRate: `${((passed / total) * 100).toFixed(1)}%`,
    results,
    runAt: new Date().toISOString(),
  };
}

/**
 * Find regression patterns
 * Errors that used to be fixed but now fail
 */
export function findRegressions(analyticsPath) {
  const errors = getAllErrors(analyticsPath);

  const regressions = errors.filter((e) => {
    // Errors that were previously fixed
    if (!e.autoFixApplied) return false;

    // Check if similar errors are now failing
    const similarErrors = errors.filter(
      (se) =>
        se.classification?.category === e.classification?.category &&
        se.error.slice(0, 30) === e.error.slice(0, 30) &&
        !se.autoFixApplied &&
        new Date(se.createdAt) > new Date(e.createdAt)
    );

    return similarErrors.length > 0;
  });

  return {
    regressions,
    count: regressions.length,
    timestamp: new Date().toISOString(),
  };
}
