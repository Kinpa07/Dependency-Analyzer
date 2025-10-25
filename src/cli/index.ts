import { findSourceFiles } from "@adapters/filesystem/fileScanner";
import { parseImports, normalizeImportPaths } from "@adapters/filesystem/importParser";
import { runStaticAnalysis } from "@core/analyzer";

const options = {
  rootPath: "./sample-src",
  include: ["ts"],
  exclude: ["node_modules"],
};

const files = findSourceFiles(options);
const parsed = parseImports(files);
const normalized = normalizeImportPaths(parsed, files);

const analysis = runStaticAnalysis(normalized);

console.log("\n Static Dependency Analysis Result:");
console.dir(analysis, { depth: null });
