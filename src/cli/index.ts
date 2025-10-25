// TypeScript dependency analysis entrypoint.
// Executes the full analysis pipeline:
//
// 1. Scans the project for TypeScript files
// 2. Parses and normalizes import relationships
// 3. Runs static dependency analysis
// 4. Optionally performs LLM-based analysis
// 5. Generates and exports a Markdown report

import { findSourceFiles } from "@adapters/filesystem/fileScanner";
import {
  parseImports,
  normalizeImportPaths,
} from "@adapters/filesystem/importParser";
import { runStaticAnalysis } from "@core/analyzer";
import { analyzeDependenciesWithLLM } from "@adapters/llm/openaiClient";
import { buildReport, exportMarkdownReport } from "@core/report";
import { DEFAULT_CONFIG, ENV, validateEnvironment } from "@config/defaults";

(async () => {
  console.log("Starting dependency analysis...");
  console.log(`Analyzing folder: ${DEFAULT_CONFIG.rootPath}`);

  try {
    // Validate required environment configuration
    validateEnvironment();

    // Step 1: Scan for source files
    const files = findSourceFiles(DEFAULT_CONFIG);
    if (files.length === 0) {
      console.warn("No files found. Exiting.");
      return;
    }

    // Step 2: Parse and normalize import paths
    const parsed = parseImports(files);
    const normalized = normalizeImportPaths(parsed, files);

    // Step 3: Perform static dependency analysis
    const staticAnalysis = runStaticAnalysis(normalized);
    console.log("\nStatic analysis complete.");

    // Prepare structured input for optional LLM-based analysis
    const llmInput = {
      modules: normalized.map((n) => n.file),
      dependencies: Object.fromEntries(
        normalized.map((n) => [n.file, n.imports])
      ),
      externals: Array.from(
        new Set(
          normalized.flatMap((n) =>
            n.imports.filter((imp) => !imp.startsWith("."))
          )
        )
      ),
      metrics: staticAnalysis.metrics,
      cycles: staticAnalysis.cycles,
    };

    // Step 4: Optionally perform AI-based dependency analysis
    let llmInsights = null;
    if (ENV.USE_LLM) {
      console.log("\nRunning LLM-based dependency analysis...");
      llmInsights = await analyzeDependenciesWithLLM(llmInput);
    } else {
      console.log(
        "\nSkipping LLM analysis (set USE_LLM=true in .env to enable)."
      );
    }

    // Step 5: Generate and export the final Markdown report
    const report = buildReport(staticAnalysis, llmInsights);
    exportMarkdownReport(report, staticAnalysis, undefined, DEFAULT_CONFIG.rootPath);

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
