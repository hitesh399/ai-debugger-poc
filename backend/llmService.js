import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

/**
 * Call LLM with enhanced error handling and response validation
 */
export async function callLLM(prompt) {
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_tokens: 1500,
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid OpenAI response structure");
    }

    const content = data.choices[0].message.content;
    const parsed = JSON.parse(content);

    // Validate and enhance response
    return enhanceResponse(parsed);
  } catch (err) {
    console.error("❌ LLM error:", err.message);
    throw new Error(`LLM analysis failed: ${err.message}`);
  }
}

/**
 * Validate and enhance LLM response with confidence scoring
 */
function enhanceResponse(response) {
  // Validate required fields
  const required = ["rootCause", "explanation", "fix", "code"];
  for (const field of required) {
    if (!response[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  // Calculate confidence score based on response quality
  const confidence = calculateConfidence(response);

  // Determine severity based on error analysis
  const severity = determineSeverity(response.rootCause);

  return {
    rootCause: response.rootCause,
    explanation: response.explanation,
    fix: response.fix,
    code: response.code,
    affectedLines: response.affectedLines || [],
    relatedPatterns: response.relatedPatterns || [],
    confidence,
    severity,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Calculate confidence score (0-1)
 * Based on response completeness and clarity
 */
function calculateConfidence(response) {
  let score = 0.5; // Base score

  // Length checks (too short = low confidence)
  if (response.rootCause?.length > 50) score += 0.1;
  if (response.explanation?.length > 100) score += 0.1;
  if (response.fix?.length > 50) score += 0.1;
  if (response.code?.length > 100) score += 0.1;

  // Additional data points
  if (response.affectedLines?.length > 0) score += 0.1;
  if (response.relatedPatterns?.length > 0) score += 0.1;

  // Code syntax check (basic)
  if (
    response.code &&
    (response.code.includes("function") ||
      response.code.includes("const") ||
      response.code.includes("return"))
  ) {
    score += 0.1;
  }

  return Math.min(score, 1.0);
}

/**
 * Determine error severity
 */
function determineSeverity(rootCause) {
  const cause = rootCause.toLowerCase();

  if (cause.includes("null") || cause.includes("undefined")) {
    return "high";
  }
  if (cause.includes("infinite") || cause.includes("loop")) {
    return "critical";
  }
  if (cause.includes("memory") || cause.includes("leak")) {
    return "critical";
  }
  if (cause.includes("async") || cause.includes("promise")) {
    return "medium";
  }
  if (cause.includes("type")) {
    return "medium";
  }

  return "low";
}
