// Parses TypeScript files using ts-morph to extract import dependencies.
// Handles default, named, and namespace imports, type-only imports,
// re-exports (export ... from), and both relative and external module paths.

import path from "path";
import { Project } from "ts-morph";
import { ModuleId } from "@core/types";

/**
 * Parsed import info for a single file.
 */
export interface FileImportData {
  file: ModuleId;
  imports: string[]; // e.g. './utils', 'lodash'
}

/**
 * Parses TypeScript files and collects their import specifiers.
 * @param filePaths Absolute paths of the files to analyze.
 * @returns Array of { file, imports } entries for each module.
 */
export function parseImports(filePaths: string[]): FileImportData[] {
  const project = new Project({
    skipAddingFilesFromTsConfig: true,
    compilerOptions: {
      allowJs: true,
    },
  });

  // Add each file to the in-memory project
  filePaths.forEach((filePath) => project.addSourceFileAtPath(filePath));

  const parsedResults: FileImportData[] = [];

  for (const sourceFile of project.getSourceFiles()) {
    const filePath = path.resolve(sourceFile.getFilePath());
    const importDeclarations = sourceFile.getImportDeclarations();

    const imports = importDeclarations.map((dec) =>
      dec.getModuleSpecifierValue().trim()
    );

    // Also capture re-exports like: export * from './foo';
    const exportDeclarations = sourceFile.getExportDeclarations();
    for (const exp of exportDeclarations) {
      const spec = exp.getModuleSpecifierValue();
      if (spec) imports.push(spec.trim());
    }

    parsedResults.push({ file: filePath, imports });
  }

  return parsedResults;
}

/**
 * Normalizes import paths for graph analysis.
 * Converts relative imports to absolute paths when possible.
 */
export function normalizeImportPaths(
  imports: FileImportData[],
  allFiles: string[]
): FileImportData[] {
  const normalized: FileImportData[] = [];

  for (const { file, imports: importList } of imports) {
    const normalizedImports = importList.map((specifier) => {
      // External package import (e.g. lodash, uuid)
      if (!specifier.startsWith(".") && !specifier.startsWith("/")) {
        return specifier;
      }

      // Relative import → resolve to absolute path
      const absPath = path.resolve(path.dirname(file), specifier);

      // Match against discovered files (with or without .ts extension)
      const matchedFile = allFiles.find((f) => f.startsWith(absPath));
      return matchedFile ?? specifier;
    });

    normalized.push({ file, imports: normalizedImports });
  }

  return normalized;
}
