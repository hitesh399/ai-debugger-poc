import path from "path";
import { callLLM } from "./llmService.js";
import { buildPrompt } from "./prompts.js";
import { buildContext, formatContextForLLM, getContextSummary } from "./contextBuilder.js";
import { detectReactPatterns, getReactPromptAddition } from "./reactPatterns.js";

export async function analyzeError({ error, stack, filePath }) {
  const projectRoot = path.resolve(process.cwd(), "..", "frontend");

  let contextData = {
    files: [],
    formatted: "Code not found",
    summary: null,
  };

  let reactPatterns = [];

  try {
    if (filePath) {
      console.log("🔍 Building multi-file context for:", filePath);

      const context = await buildContext(filePath, projectRoot, {
        maxFiles: 3,
        maxDepth: 2,
        maxTotalSize: 100 * 1024,
      });

      contextData.files = context.files;
      contextData.formatted = formatContextForLLM(context.files);
      contextData.summary = getContextSummary(context.files);

      console.log("✅ Context built:", contextData.summary);

      // Detect React-specific patterns
      const mainFileCode = context.files[0]?.content || "";
      reactPatterns = detectReactPatterns(mainFileCode, error);

      if (reactPatterns.length > 0) {
        console.log("⚛️ React patterns detected:", reactPatterns);
      }
    }
  } catch (err) {
    console.error("❌ Context building error:", err.message);
  }

  // Build prompt with React-specific enhancements
  let prompt = buildPrompt(error, stack, contextData.formatted);

  if (reactPatterns.length > 0) {
    prompt += getReactPromptAddition(reactPatterns);
  }

  const llmResult = await callLLM(prompt);

  return {
    ...llmResult,
    context: contextData.summary,
    reactPatterns: reactPatterns.map((p) => p.pattern),
  };
}
