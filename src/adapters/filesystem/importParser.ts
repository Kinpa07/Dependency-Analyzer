// Parses files using ts-morph to extract import dependencies.
// Supports:
// - Default, named, and namespace imports
// - Type-only imports
// - Re-exports (export ... from)
// - Both relative and external module paths

import path from "path";
import { Project } from "ts-morph";
import { FileImportData } from "@core/types";

/**
 * Parses files to collect all import specifiers.
 *
 * @param filePaths Absolute paths of the files to analyze.
 * @returns Array of { file, imports, unresolvedImports } for each analyzed module.
 */
export function parseImports(filePaths: string[]): FileImportData[] {
  const project = new Project({
    skipAddingFilesFromTsConfig: true,
    compilerOptions: { allowJs: true },
  });

  // Load all files into an in-memory ts-morph project
  filePaths.forEach((filePath) => project.addSourceFileAtPath(filePath));

  const parsedResults: FileImportData[] = [];

  for (const sourceFile of project.getSourceFiles()) {
    const filePath = path.resolve(sourceFile.getFilePath());
    const imports: string[] = [];
    const unresolved: string[] = [];

    // Static import declarations (import x from '...')
    for (const dec of sourceFile.getImportDeclarations()) {
      const spec = dec.getModuleSpecifierValue()?.trim();
      if (spec) imports.push(spec);
    }

    // Re-export statements (export * from './foo')
    for (const exp of sourceFile.getExportDeclarations()) {
      const spec = exp.getModuleSpecifierValue()?.trim();
      if (spec) imports.push(spec);
    }

    parsedResults.push({
      file: filePath,
      imports,
      unresolvedImports: unresolved,
    });
  }

  return parsedResults;
}

/**
 * Normalizes import paths for dependency graph construction.
 * Converts relative imports to absolute paths and tracks unresolved entries.
 *
 * @param imports Parsed import data for each file.
 * @param allFiles All discovered project files.
 * @returns Normalized import data with absolute paths and unresolved imports.
 */
export function normalizeImportPaths(
  imports: FileImportData[],
  allFiles: string[]
): FileImportData[] {
  const normalized: FileImportData[] = [];

  for (const { file, imports: importList } of imports) {
    const resolvedImports: string[] = [];
    const unresolvedImports: string[] = [];

    for (const specifier of importList) {
      try {
        // External packages (e.g., lodash, uuid)
        if (!specifier.startsWith(".") && !specifier.startsWith("/")) {
          resolvedImports.push(specifier);
          continue;
        }

        // Resolve relative imports to absolute paths
        const absPath = path.resolve(path.dirname(file), specifier);

        // Attempt to match against known files
        const matchedFile = allFiles.find((f) => f.startsWith(absPath));

        if (matchedFile) resolvedImports.push(matchedFile);
        else unresolvedImports.push(specifier);
      } catch {
        unresolvedImports.push(specifier);
      }
    }

    normalized.push({ file, imports: resolvedImports, unresolvedImports });
  }

  return normalized;
}
