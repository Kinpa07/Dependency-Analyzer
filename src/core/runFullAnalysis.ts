// Full dependency analysis workflow.
// Provides a reusable function that performs the complete
// dependency analysis pipeline for both the CLI and API server.

import { findSourceFiles } from "@adapters/filesystem/fileScanner";
import {
  parseImports,
  normalizeImportPaths,
} from "@adapters/filesystem/importParser";
import { runStaticAnalysis } from "@core/analyzer";
import { analyzeDependenciesWithLLM } from "@adapters/llm/openaiClient";
import { buildReport } from "@core/report";
import { DEFAULT_CONFIG, ENV, validateEnvironment } from "@config/defaults";

/**
 * Runs the full dependency analysis process.
 * Combines static analysis with optional LLM insights.
 *
 * @returns An object containing the final report and static analysis results.
 * @throws Error if no source files are found or analysis fails.
 */
export async function runFullAnalysis() {
  // Validate environment variables and configuration
  validateEnvironment();

  // Step 1: Locate all source files
  const files = findSourceFiles(DEFAULT_CONFIG);
  if (files.length === 0) throw new Error("No files found for analysis.");

  // Step 2: Parse import declarations and normalize paths
  const parsed = parseImports(files);
  const normalized = normalizeImportPaths(parsed, files);

  // Step 3: Perform static dependency analysis
  const staticResult = runStaticAnalysis(normalized);

  // Attach raw import data for report visibility (e.g. unresolved imports)
  staticResult.rawImports = normalized;

  // Step 4: Optionally run LLM-based analysis for higher-level insights
  let llmInsights = null;
  if (ENV.USE_LLM) {
    llmInsights = await analyzeDependenciesWithLLM({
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
      metrics: staticResult.metrics,
      cycles: staticResult.cycles,
    });
  }

  // Step 5: Combine results into a structured report
  const report = buildReport(staticResult, llmInsights);
  return { report, staticResult };
}
