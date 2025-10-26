// Dependency analysis CLI entrypoint.
// Executes the full analysis pipeline and exports a Markdown report.

import { runFullAnalysis } from "@core/runFullAnalysis";
import { exportMarkdownReport } from "@core/report";
import { DEFAULT_CONFIG, validateEnvironment } from "@config/defaults";

(async () => {
  console.log("Starting dependency analysis...");
  console.log(`Analyzing folder: ${DEFAULT_CONFIG.rootPath}`);

  try {
    // Validate required environment configuration
    validateEnvironment();

    // Run the complete dependency analysis pipeline
    const { report, staticResult } = await runFullAnalysis();

    // Export the final Markdown report
    exportMarkdownReport(report, staticResult, undefined, DEFAULT_CONFIG.rootPath);

    console.log("\nDependency analysis complete.");
  } catch (error: unknown) {
    // Type-safe error handling with fallback
    const message =
      error instanceof Error
        ? error.message
        : typeof error === "string"
        ? error
        : JSON.stringify(error);

    console.error("\nAnalysis failed:", message);
    process.exit(1);
  }
})();
