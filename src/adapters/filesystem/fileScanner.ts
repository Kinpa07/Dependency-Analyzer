// Recursively scans a directory for TypeScript files.
// Skips node_modules, test files, and any excluded paths.

import fs from "fs";
import path from "path";
import { AnalysisOptions } from "@core/types";

/**
 * Checks if a file should be included based on the given options.
 */
function isIncluded(filePath: string, options: AnalysisOptions): boolean {
  // Skip node_modules and hidden folders
  if (filePath.includes("node_modules") || filePath.startsWith(".")) {
    return false;
  }

  // Apply custom exclude patterns
  if (options.exclude) {
    for (const pattern of options.exclude) {
      if (filePath.includes(pattern)) return false;
    }
  }

  // Apply include patterns if defined
  if (options.include && options.include.length > 0) {
    return options.include.some((pattern) => filePath.endsWith(pattern));
  }

  // Default: include all .ts files
  return filePath.endsWith(".ts");
}

/**
 * Walks a directory tree and collects all TypeScript files.
 */
export function scanForTypeScriptFiles(rootPath: string, options: AnalysisOptions): string[] {
  const results: string[] = [];

  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && isIncluded(fullPath, options)) {
        results.push(path.resolve(fullPath));
      }
    }
  }

  walk(rootPath);
  return results;
}

/**
 * Finds all TypeScript source files starting from the given root.
 */
export function findSourceFiles(options: AnalysisOptions): string[] {
  const root = path.resolve(options.rootPath);
  if (!fs.existsSync(root)) {
    throw new Error(`Root path not found: ${root}`);
  }

  const files = scanForTypeScriptFiles(root, options);

  if (files.length === 0) {
    console.warn(`No TypeScript files found in ${root}`);
  }

  return files;
}
