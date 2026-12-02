import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { DIAGRAM_CATALOG, SEMANTIC_PATTERNS } from "../src/diagrams-catalog.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIAGRAMS_CATALOG_TS = join(HERE, "..", "..", "ui", "src", "diagram", "diagrams", "catalog.ts");

test("MCP diagrams-catalog 与 @hulianui/ui/diagram 源码 54 种类型 + 9 种语义模式完全同步", () => {
  const src = readFileSync(DIAGRAMS_CATALOG_TS, "utf8");
  const tsTypes = [...src.matchAll(/\{\s*type:\s*"([^"]+)"/g)].map((m) => m[1]);
  const tsPatterns = [...src.matchAll(/\{\s*pattern:\s*"([^"]+)"/g)].map((m) => m[1]);

  assert.equal(DIAGRAM_CATALOG.length, 54);
  assert.deepEqual(
    DIAGRAM_CATALOG.map((d) => d.type),
    tsTypes,
    "MCP diagram types must match packages/ui/src/diagram/diagrams/catalog.ts exactly",
  );
  assert.equal(SEMANTIC_PATTERNS.length, 9);
  assert.deepEqual(
    SEMANTIC_PATTERNS.map((p) => p.pattern),
    tsPatterns,
    "MCP semantic patterns must match packages/ui/src/diagram/diagrams/catalog.ts exactly",
  );
});
