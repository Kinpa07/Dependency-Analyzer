// Unique ID for a module or file (e.g. "src/utils/mathUtils.ts")
export type ModuleId = string;

/**
 * Directed graph of module imports.
 * Each node is a file; each edge means one file imports another.
 * Example: fileA → fileB means fileA imports fileB.
 */
export interface DependencyGraph {
  /** All files found during the scan */
  nodes: Set<ModuleId>;

  /** Map of source file → imported files */
  edges: Map<ModuleId, Set<ModuleId>>;

  /** External package imports (e.g. from node_modules) */
  externals: Set<string>;
}

/**
 * Basic stats collected from the dependency graph.
 * Helpful for spotting complexity or heavy coupling.
 */
export interface GraphMetrics {
  totalFiles: number;
  totalEdges: number;
  inDegree: Record<ModuleId, number>;
  outDegree: Record<ModuleId, number>;
  mostDependedOn: ModuleId[]; // high in-degree
  mostDependent: ModuleId[]; // high out-degree
}

/**
 * A circular dependency path.
 * Example: ["a.ts", "b.ts", "c.ts", "a.ts"]
 */
export type Cycle = ModuleId[];

/**
 * Parsed import information for a single file.
 * Includes both resolved and unresolved imports.
 */
export interface FileImportData {
  file: ModuleId;
  imports: string[];
  unresolvedImports?: string[];
}

/**
 * Result from the static dependency analysis.
 */
export interface StaticAnalysisResult {
  cycles: Cycle[];
  metrics: GraphMetrics;
  tightlyCoupledModules: ModuleId[];
  complexityLevel: "low" | "moderate" | "high";

  /**
   * Raw import data from the parser (includes unresolved imports).
   * Used for extended reporting.
   */
  rawImports?: FileImportData[];
}

/**
 * Data passed to the LLM for deeper insights.
 */
export interface LlmInput {
  modules: ModuleId[];
  dependencies: Record<ModuleId, ModuleId[]>; // adjacency list
  externals: string[];
  metrics: GraphMetrics;
  cycles: Cycle[];
}

/**
 * Response structure from the LLM analysis.
 */
export interface LlmInsights {
  issues: string[];
  refactorRecommendations: string[];
}

/**
 * Combined report with both static and LLM analysis results.
 */
export interface AnalysisReport {
  summary: {
    totalFiles: number;
    totalDependencies: number;
    localDependencies: number;
    externalDependencies: string[];
    complexityLevel: "low" | "moderate" | "high";
  };
  circularDependencies: Cycle[];
  tightlyCoupledModules: ModuleId[];
  llmInsights?: LlmInsights;
}

/**
 * Options for running the analysis.
 * Can come from CLI flags or a config file.
 */
export interface AnalysisOptions {
  rootPath: string;
  include?: string[];
  exclude?: string[];
  useLlm?: boolean;
}
