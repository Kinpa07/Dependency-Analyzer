/**
 * Default Configuration
 * ---------------------
 * Centralized configuration for the dependency analyzer.
 * Handles environment variables, runtime flags, and analysis options.
 */

import { config as loadEnv } from "dotenv";
import { AnalysisOptions } from "@core/types";

loadEnv();

export const DEFAULT_CONFIG: AnalysisOptions = {
  rootPath: "./sample-src",
  include: ["ts", "js", "jsx"],
  exclude: ["node_modules", ".test.ts", ".spec.ts"],
  useLlm: process.env.USE_LLM === "true",
};

export const ENV = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  USE_LLM: process.env.USE_LLM === "true",
};

/**
 * Helper: Ensure environment variables are valid when using LLM.
 */
export function validateEnvironment() {
  if (ENV.USE_LLM && !ENV.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY in environment variables.");
  }
}
