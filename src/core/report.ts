// Report builder utilities.
// Combines static and LLM analysis results into a structured report
// and generates Markdown summaries with dependency metrics.

import fs from "fs";
import path from "path";
import { AnalysisReport, StaticAnalysisResult, LlmInsights } from "@core/types";

/**
 * Builds a structured report object from analysis results.
 */
export function buildReport(
  staticResult: StaticAnalysisResult,
  llmInsights: LlmInsights | null
): AnalysisReport {
  const externals = Object.keys(staticResult.metrics.inDegree).filter(
    (f) => !f.startsWith(".") && !f.startsWith(path.sep)
  );

  return {
    summary: {
      totalFiles: staticResult.metrics.totalFiles,
      totalDependencies: staticResult.metrics.totalEdges,
      localDependencies: staticResult.metrics.totalEdges - externals.length,
      externalDependencies: externals,
      complexityLevel: staticResult.complexityLevel,
    },
    circularDependencies: staticResult.cycles,
    tightlyCoupledModules: staticResult.tightlyCoupledModules,
    llmInsights: llmInsights ?? undefined,
  };
}

/**
 * Generates a Markdown-formatted dependency report.
 */
export function generateMarkdownReport(
  report: AnalysisReport,
  staticResult?: StaticAnalysisResult
): string {
  let md = `# Dependency Analysis Report\n\n`;

  // Summary
  md += `## Summary\n`;
  md += `- **Total Files:** ${report.summary.totalFiles}\n`;
  md += `- **Total Dependencies:** ${report.summary.totalDependencies}\n`;
  md += `- **External Dependencies:** ${
    report.summary.externalDependencies.join(", ") || "None"
  }\n`;
  md += `- **Complexity Level:** ${report.summary.complexityLevel}\n\n`;

  // Graph metrics
  if (staticResult) {
    const metrics = staticResult.metrics;

    md += `## Dependency Metrics\n`;
    md += `- **Total Imports (Out-degree):** ${Object.values(
      metrics.outDegree
    ).reduce((a, b) => a + b, 0)}\n`;
    md += `- **Total Times Imported (In-degree):** ${Object.values(
      metrics.inDegree
    ).reduce((a, b) => a + b, 0)}\n\n`;

    md += `### Most Dependent Modules (importing many others)\n`;
    metrics.mostDependent.forEach((m, i) => {
      md += `${i + 1}. \`${m}\` — imports ${
        metrics.outDegree[m] ?? 0
      } modules\n`;
    });
    md += `\n`;

    md += `### Most Depended-On Modules (imported by many)\n`;
    metrics.mostDependedOn.forEach((m, i) => {
      md += `${i + 1}. \`${m}\` — imported by ${
        metrics.inDegree[m] ?? 0
      } modules\n`;
    });
    md += `\n`;
  }

  // Circular dependencies
  if (report.circularDependencies.length > 0) {
    md += `## Circular Dependencies\n`;
    report.circularDependencies.forEach((cycle, i) => {
      md += `${i + 1}. \`${cycle.join(" → ")}\`\n`;
    });
    md += "\n";
  } else {
    md += `## Circular Dependencies\nNo circular dependencies detected.\n\n`;
  }

  // Tightly coupled modules
  if (report.tightlyCoupledModules.length > 0) {
    md += `## Tightly Coupled Modules\n`;
    report.tightlyCoupledModules.forEach((m) => {
      md += `- \`${m}\`\n`;
    });
    md += "\n";
  }

  // Unresolved Imports
  if (staticResult?.rawImports) {
    const unresolvedEntries = staticResult.rawImports
      .filter((f) => f.unresolvedImports && f.unresolvedImports.length > 0)
      .map((f) => ({
        file: f.file,
        unresolved: f.unresolvedImports!,
      }));

    if (unresolvedEntries.length > 0) {
      md += `##  Unresolved Imports\n`;
      unresolvedEntries.forEach(({ file, unresolved }) => {
        md += `- **${path.basename(file)}** → ${unresolved.join(", ")}\n`;
      });
      md += `\n`;
    }
  }

  // LLM insights
  if (report.llmInsights) {
    md += `## LLM Insights\n\n### Issues\n`;
    report.llmInsights.issues.forEach((i) => (md += `- ${i}\n`));
    md += `\n### Refactor Recommendations\n`;
    report.llmInsights.refactorRecommendations.forEach(
      (r) => (md += `- ${r}\n`)
    );
    md += "\n";
  }

  md += `---\n_Analysis completed successfully._\n`;

  return md;
}

/**
 * Writes the Markdown report to a file.
 * @param report The combined analysis report.
 * @param staticResult The static analysis data (used for metrics).
 * @param outputPath Optional path for the output file (default: analysis-report.md)
 */
export function exportMarkdownReport(
  report: AnalysisReport,
  staticResult: StaticAnalysisResult,
  outputPath?: string,
  rootPath?: string
): void {
  // Determine report file name
  let reportName = "analysis-report";

  if (rootPath) {
    const folderName = path.basename(path.resolve(rootPath));
    reportName += `-${folderName}`;
  }

  const targetPath =
    outputPath ?? path.resolve(process.cwd(), `${reportName}.md`);

  const markdown = generateMarkdownReport(report, staticResult);
  fs.writeFileSync(targetPath, markdown, "utf-8");

  console.log(`Markdown report saved to: ${targetPath}`);
}
