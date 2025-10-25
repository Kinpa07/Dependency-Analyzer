import { findSourceFiles } from "@adapters/filesystem/fileScanner";
import { parseImports, normalizeImportPaths } from "@adapters/filesystem/importParser";

const options = {
  rootPath: "./sample-src",
  include: ["ts"],
  exclude: ["node_modules"],
};

const files = findSourceFiles(options);
const parsed = parseImports(files);
const normalized = normalizeImportPaths(parsed, files);

console.log("Parsed Import Data:");
console.dir(normalized, { depth: null });
