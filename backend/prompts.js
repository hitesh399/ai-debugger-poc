export function buildPrompt(error, stack, code) {
  return `You are a senior React developer and expert debugger specializing in TypeScript applications.

ERROR MESSAGE:
${error}

STACK TRACE:
${stack}

SOURCE CODE (multi-file context):
${code}

ANALYSIS TASK:
1. Identify the root cause of the error
2. Trace data flow across files if needed
3. Explain the issue briefly and clearly
4. Suggest a fix
5. Provide corrected code (only the relevant function/component)

RESPONSE FORMAT (MUST be valid JSON):
{
  "rootCause": "Brief explanation of root cause",
  "explanation": "Detailed explanation of what went wrong",
  "fix": "Step-by-step fix instructions",
  "code": "Corrected code snippet (minimal change)",
  "affectedLines": [1, 2, 3],
  "relatedPatterns": ["pattern1", "pattern2"]
}

Respond ONLY with the JSON object, no markdown or additional text.`;
}