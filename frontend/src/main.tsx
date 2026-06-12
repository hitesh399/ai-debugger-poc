import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { logError } from "./errorLogger";
import ErrorBoundary from "./ErrorBoundary.tsx";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <StrictMode>
      <App />
    </StrictMode>
  </ErrorBoundary>,
);

// Global JS errors
window.onerror = function (message, _source, _lineno, _colno, error) {
  logError(error || new Error(String(message)));
};

// Unhandled promises
window.onunhandledrejection = function (event: PromiseRejectionEvent) {
  logError(
    event.reason instanceof Error
      ? event.reason
      : new Error(String(event.reason)),
  );
};
