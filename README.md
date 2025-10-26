# Dependency Analyzer

**TypeScript and JavaScript dependency analysis tool** that detects circular dependencies, coupling metrics, and provides **LLM-powered insights** for modularity and refactoring recommendations.

---

## Folder Structure

```text
src/
├── adapters/               # Interfaces to external systems
│   ├── filesystem/
│   │   ├── fileScanner.ts     # Recursively finds files in the project
│   │   └── importParser.ts    # Parses & normalizes import dependencies
│   └── llm/
│       └── openaiClient.ts    # Handles LLM-based analysis (OpenAI integration)
│
├── core/                   # Core business logic
│   ├── analyzer.ts            # Builds dependency graph & computes metrics
│   ├── report.ts              # Generates Markdown reports
│   ├── runFullAnalysis.ts     # Reusable full analysis workflow (CLI/API)
│   └── types.ts               # Shared type definitions for strong typing
│
├── cli/
│   └── index.ts               # CLI entrypoint for running analysis manually
│
├── config/
│   └── defaults.ts            # Default configuration & environment validation
│
├── server/
│   └── index.ts               # Express API serving Markdown report
│
├── sample-src/                # Sample TypeScript files to analyze
└── sample-js/                 # Sample JavaScript and JSX files to analyze
```

## QuickStart Guide
Clone the Repository:

git clone https://github.com/Kinpa07/Dependency-Analyzer.git

cd Dependency-Analyzer

Install Dependencies

npm install

Configure Environment Variables

Create a .env file in the root of the project with the following structure:

OPENAI_API_KEY=your_api_key_here

USE_LLM=true        # optional: disable to skip AI analysis

Running the App:

CLI Mode - npm run dev

API Server Mode - npm run server

## Features:
Static (Heuristic) Dependency Analysis

Config file that controls which rootpath to analyze, files to be included, files to excluded. 

Default Configuration:
```text
    export const DEFAULT_CONFIG: AnalysisOptions = {
    rootPath: "./sample-src",
    include: ["ts", "js", "jsx"],
    exclude: ["node_modules", ".test.ts", ".spec.ts"],
    useLlm: process.env.USE_LLM === "true",
  };
```
Parses .ts, .tsx, .js, .jsx files

Handles imports, re-exports

Detects circular dependencies

Calculates coupling and complexity metrics

LLM-Powered Insights

Analyzes dependency structure (no source code shared)

Provides modularity & refactoring recommendations

Captures unresolved imports without crashing

Handles edge cases & alias imports

## Markdown Report

Includes:

Summary statistics

Dependency metrics

Circular dependencies

Tightly coupled modules

Unresolved imports

LLM insights

Dual Usage

Run via CLI or server as a REST API with Express


# Example Dependency Analysis Report Using LLM

## Summary
- **Total Files:** 5
- **Total Dependencies:** 11
- **External Dependencies:** C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/mathUtils, C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils, C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/templateUtils, C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/arrayUtils
- **Complexity Level:** moderate

## Dependency Metrics
- **Total Imports (Out-degree):** 11
- **Total Times Imported (In-degree):** 11

### Most Dependent Modules (importing many others)
1. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/statsUtils` — imports 4 modules
2. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/arrayUtils` — imports 3 modules
3. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils` — imports 2 modules

### Most Depended-On Modules (imported by many)
1. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/mathUtils` — imported by 4 modules
2. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils` — imported by 3 modules
3. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/templateUtils` — imported by 3 modules

## Circular Dependencies
1. `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils → C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/templateUtils → C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils`

## Tightly Coupled Modules
- `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/stringUtils`
- `C:/Users/venel/Desktop/ts-dependency-analyzer/sample-src/templateUtils`

##  Unresolved Imports
- **mathUtils.ts** → ./utils/missing

## LLM Insights

### Issues
- Detected a circular dependency between stringUtils and templateUtils, which can lead to runtime errors and maintenance challenges.
- Modules like mathUtils, stringUtils, and templateUtils are highly depended upon, indicating possible tight coupling and risk of becoming bottlenecks.
- statsUtils, arrayUtils, and stringUtils are highly dependent on other modules, suggesting they may be doing too much or violating single responsibility.
- Direct usage of external dependencies such as lodash and uuid increases risk if their APIs change or if they are not properly abstracted.
- Multiple modules are listed as both internal and external, which may indicate confusion between project boundaries or improper encapsulation.

### Refactor Recommendations
- Break the circular dependency between stringUtils and templateUtils by extracting shared logic into a separate utility module or by refactoring their responsibilities.
- Review highly depended-upon modules (mathUtils, stringUtils, templateUtils) and split them into smaller, more focused modules to reduce coupling.
- Audit modules with many dependencies (statsUtils, arrayUtils, stringUtils) and refactor to ensure each module adheres to the single responsibility principle.
- Introduce abstraction layers or wrapper modules for external dependencies like lodash and uuid to isolate their usage and simplify future replacements.
- Clarify and enforce boundaries between internal and external modules to improve encapsulation and prevent accidental cross-boundary dependencies.

---
_Analysis completed successfully._
