export function extractFilePath(componentStack?: string): string | null {
  if (!componentStack) return null;

  // ✅ Step 1: Find any /src/... path inside string
  const match = componentStack.match(/\/src\/[^)\s"]+/);

  if (!match) return null;

  let filePath = match[0]; // "/src/App.tsx?t=..."

  // ✅ Step 2: Remove query params
  filePath = filePath.split("?")[0];

  // ✅ Step 3: Remove leading "/"
  filePath = filePath.replace(/^\//, "");

  return filePath; // "src/App.tsx"
}
