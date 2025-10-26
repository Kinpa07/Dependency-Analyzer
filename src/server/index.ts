// Express server for the Dependency Analysis API.
// Provides HTTP endpoints for health checks and Markdown-based analysis results.

import express from "express";
import { runFullAnalysis } from "@core/runFullAnalysis";
import { generateMarkdownReport } from "@core/report";

const app = express();
const PORT = process.env.PORT || 3000;

// Health check endpoint
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Dependency analysis endpoint (returns Markdown)
app.get("/analyze", async (_req, res) => {
  try {
    const { report, staticResult } = await runFullAnalysis();
    const markdown = generateMarkdownReport(report, staticResult);

    res.type("text/markdown").send(markdown);
  } catch (error: unknown) {
    // Type-safe error handling
    const isError = error instanceof Error;

    // Log details for developers (not exposed to clients)
    console.error("Analysis error:", isError ? error.stack : error);

    // User-facing error message
    const message = isError
      ? `Analysis failed: ${error.message}`
      : "Analysis failed due to an unknown error.";

    res
      .status(500)
      .type("text/plain")
      .send(`${message}\n\nCheck server logs for details.`);
  }
});

// Fallback for undefined routes
app.use((_req, res) => {
  res
    .status(404)
    .type("text/plain")
    .send("404 - Endpoint not found. Available routes: /health, /analyze.");
});

// Start server
app.listen(PORT, () => {
  console.log(`Dependency Analyzer API running at http://localhost:${PORT}`);
  console.log(`Access Markdown report at: http://localhost:${PORT}/analyze`);
});
