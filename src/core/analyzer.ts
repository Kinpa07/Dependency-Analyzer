// Static dependency analysis utilities.
// Works with absolute file paths produced by the parser.
//
// Detects:
// - Circular dependencies (A → B → A)
// - Tightly coupled modules (mutual or dense imports)
// - Overall complexity of the dependency graph

import path from "path";
import { Cycle, StaticAnalysisResult } from "@core/types";

/**
 * Normalizes absolute paths for comparison.
 * - Standardizes slashes
 * - Removes ".ts" extension
 */
function normalize(p: string): string {
  return path
    .normalize(p)
    .replace(/\\/g, "/")
    .replace(/\.(t|j)sx?$/, ""); // removes .ts, .tsx, .js, .jsx
}

/**
 * Finds circular dependencies using DFS.
 */
function detectCircularDependencies(
  parsed: { file: string; imports: string[] }[]
): Cycle[] {
  const cycles: Cycle[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();

  // Map of file -> local imports (absolute paths only)
  const fileMap = new Map<string, string[]>();
  for (const { file, imports } of parsed) {
    const src = normalize(file);
    const deps = imports
      .filter((i) => path.isAbsolute(i)) // internal project deps
      .map(normalize);
    fileMap.set(src, deps);
  }

  function dfs(current: string, stack: string[]): void {
    if (visiting.has(current)) {
      const cycleStart = stack.indexOf(current);
      if (cycleStart !== -1) {
        cycles.push([...stack.slice(cycleStart), current]);
      }
      return;
    }

    if (visited.has(current)) return;

    visiting.add(current);
    stack.push(current);

    for (const dep of fileMap.get(current) || []) {
      dfs(dep, stack);
    }

    visiting.delete(current);
    visited.add(current);
    stack.pop();
  }

  for (const file of fileMap.keys()) dfs(file, []);
  return cycles;
}

/**
 * Detects modules with strong coupling.
 * Criteria:
 * - High in-degree and out-degree (import traffic)
 * - Mutual imports (A ↔ B)
 */
function detectTightlyCoupledModules(
  parsed: { file: string; imports: string[] }[]
): string[] {
  const inDegree: Record<string, number> = {};
  const outDegree: Record<string, number> = {};

  for (const { file, imports } of parsed) {
    const src = normalize(file);
    const localImports = imports.filter((i) => path.isAbsolute(i));
    const uniqueImports = Array.from(new Set(localImports.map(normalize)));

    outDegree[src] = uniqueImports.length;
    for (const dep of uniqueImports) {
      inDegree[dep] = (inDegree[dep] || 0) + 1;
    }
  }

  const avgIn =
    Object.values(inDegree).reduce((a, b) => a + b, 0) /
    Math.max(Object.keys(inDegree).length, 1);
  const avgOut =
    Object.values(outDegree).reduce((a, b) => a + b, 0) /
    Math.max(Object.keys(outDegree).length, 1);

  const tightlyCoupled = new Set<string>();

  // Heavily connected modules
  for (const file of Object.keys(outDegree)) {
    const out = outDegree[file] || 0;
    const inn = inDegree[file] || 0;
    if (out >= avgOut && inn >= avgIn) tightlyCoupled.add(file);
  }

  // Mutual imports (A ↔ B)
  for (const { file, imports } of parsed) {
    const src = normalize(file);
    for (const depRaw of imports.filter((i) => path.isAbsolute(i))) {
      const dep = normalize(depRaw);
      const depEntry = parsed.find((p) => normalize(p.file) === dep);
      if (depEntry) {
        const depImports = depEntry.imports.map(normalize);
        if (depImports.includes(src)) {
          tightlyCoupled.add(src);
          tightlyCoupled.add(dep);
        }
      }
    }
  }

  return Array.from(tightlyCoupled);
}

/**
 * Estimates overall dependency complexity.
 * Factors: edge density, cycles, and coupling.
 */
function calculateComplexity(
  parsed: { file: string; imports: string[] }[],
  cycles: Cycle[],
  tightlyCoupled: string[]
): "low" | "moderate" | "high" {
  const totalEdges = parsed.reduce(
    (sum, p) => sum + p.imports.filter((i) => path.isAbsolute(i)).length,
    0
  );
  const totalFiles = parsed.length;
  const density = totalEdges / Math.max(totalFiles, 1);

  if (
    cycles.length > 1 ||
    tightlyCoupled.length > totalFiles / 2 ||
    density > 4
  )
    return "high";
  if (cycles.length > 0 || tightlyCoupled.length > 0 || density > 2)
    return "moderate";
  return "low";
}

/**
 * Runs full static dependency analysis.
 */
export function runStaticAnalysis(
  parsed: { file: string; imports: string[] }[]
): StaticAnalysisResult {
  const normalizedParsed = parsed.map(({ file, imports }) => ({
    file: normalize(file),
    imports: imports.map(normalize),
  }));

  const cycles = detectCircularDependencies(normalizedParsed);
  const tightlyCoupled = detectTightlyCoupledModules(normalizedParsed);
  const complexityLevel = calculateComplexity(
    normalizedParsed,
    cycles,
    tightlyCoupled
  );

  const inDegree: Record<string, number> = {};
  const outDegree: Record<string, number> = {};

  for (const { file, imports } of normalizedParsed) {
    const localImports = imports.filter(
      (i) => path.isAbsolute(i) || i.includes("/")
    );
    const uniqueImports = Array.from(new Set(localImports.map(normalize)));
    outDegree[file] = uniqueImports.length;

    for (const dep of uniqueImports) {
      inDegree[dep] = (inDegree[dep] || 0) + 1;
    }
  }

  const totalEdges = Object.values(outDegree).reduce((a, b) => a + b, 0);

  return {
    cycles,
    tightlyCoupledModules: tightlyCoupled,
    complexityLevel,
    metrics: {
      totalFiles: normalizedParsed.length,
      totalEdges,
      inDegree,
      outDegree,
      mostDependedOn: Object.entries(inDegree)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([f]) => f),
      mostDependent: Object.entries(outDegree)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([f]) => f),
    },
  };
}
