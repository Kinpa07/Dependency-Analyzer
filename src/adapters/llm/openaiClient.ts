// LLM-based dependency analysis using OpenAI's API.
// Takes structured dependency metadata and asks the model
// for insights and refactor recommendations.
//
// Includes:
// - Context limiting (token optimization)
// - Strict JSON response enforcement
// - Automatic retries with format correction

import OpenAI from "openai";
import { LlmInput, LlmInsights } from "@core/types";
import { config } from "dotenv";

config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Analyzes dependency metadata using the LLM.
 * Produces structured insights and recommendations.
 *
 * @param input Parsed dependency data (modules, externals, metrics, cycles)
 * @returns LlmInsights containing `issues` and `refactorRecommendations`
 */
export async function analyzeDependenciesWithLLM(
  input: LlmInput
): Promise<LlmInsights> {
  // ---- Context limiting (prevent long prompts) ----
  const limitedModules = input.modules.slice(0, 50);

  // Build a concise summary of dependency data
  const summary = JSON.stringify(
    {
      modules: limitedModules,
      externals: input.externals,
      dependencyCount: input.metrics.totalEdges,
      cycles: input.cycles,
      mostDependedOn: input.metrics.mostDependedOn,
      mostDependent: input.metrics.mostDependent,
    },
    null,
    0
  );

  // Base conversation for the model
  const baseMessages = [
    {
      role: "system" as const,
      content:
        "You are a senior TypeScript architect analyzing a project's dependency structure. Respond ONLY in valid JSON.",
    },
    {
      role: "user" as const,
      content: `
Analyze this dependency metadata (no source code):

${summary}

Please provide:
1. A short list of potential **issues** in this structure
   (e.g., circular dependencies, overly coupled modules, risky external usage)
2. **Refactoring recommendations** to improve modularity and maintainability.

Return your response strictly as a JSON object:
{
  "issues": ["string"],
  "refactorRecommendations": ["string"]
}
`,
    },
  ];

  let lastError: unknown;

  // ---- Retry logic (3 attempts, adaptive correction) ----
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(
        `Attempt ${attempt} analyzing ${limitedModules.length} modules...`
      );

      const completion = await client.chat.completions.create({
        model: "gpt-4.1",
        response_format: { type: "json_object" },
        temperature: 0.3,
        messages: baseMessages,
      });

      const message = completion.choices[0].message;

      // Extract plain text from the response
      const text =
        message?.content && Array.isArray(message.content)
          ? message.content.map((c) => c.text ?? "").join("")
          : String(message?.content ?? "");

      // Parse the model's JSON output
      const parsed = JSON.parse(text) as LlmInsights;

      // Validate schema shape
      if (
        !parsed ||
        !Array.isArray(parsed.issues) ||
        !Array.isArray(parsed.refactorRecommendations)
      ) {
        throw new Error("Invalid LLM output schema");
      }

      console.info(
        `LLM analysis succeeded on attempt ${attempt} (${
          completion.usage?.total_tokens ?? 0
        } tokens)`
      );
      return parsed;
    } catch (error: unknown) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`Attempt ${attempt} failed: ${message}`);

      // If JSON was invalid, tell the model to fix its format
      if (attempt < 3) {
        baseMessages.push({
          role: "user",
          content:
            "Your previous response was invalid JSON. Please output valid JSON matching the required structure exactly.",
        });
      }

      // Small delay before retrying
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }

  // ---- All retries failed ----
  const fallbackMessage =
    lastError instanceof Error
      ? lastError.message
      : String(lastError ?? "Unknown error");

  console.error("All retry attempts failed:", fallbackMessage);

  // Return fallback output so the pipeline can continue gracefully
  return {
    issues: [
      "Error connecting to OpenAI API or repeated invalid JSON responses.",
    ],
    refactorRecommendations: [],
  };
}
