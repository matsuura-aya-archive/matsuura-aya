// Zod のスキーマから schemas/<種類>.schema.json を作る（docs/adr/0001）
// 使い方: node packages/schema/scripts/gen-json-schema.ts [--check]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { SCHEMAS } from "../src/entities.ts";

const root = join(import.meta.dirname, "../../..");
const outDir = join(root, "schemas");
const check = process.argv.includes("--check");
mkdirSync(outDir, { recursive: true });

let stale = 0;
for (const [type, schema] of Object.entries(SCHEMAS)) {
  // 本文は frontmatter に書かないので除く
  const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as Record<string, unknown>;
  const props = json.properties as Record<string, unknown> | undefined;
  if (props) delete props.body;
  const out = {
    title: type,
    ...json,
  };
  const file = join(outDir, `${type}.schema.json`);
  const text = `${JSON.stringify(out, null, 2)}\n`;
  if (check) {
    let current = "";
    try {
      current = readFileSync(file, "utf8");
    } catch {}
    if (current !== text) {
      console.error(`古い: schemas/${type}.schema.json`);
      stale += 1;
    }
  } else {
    writeFileSync(file, text);
  }
}
if (stale > 0) {
  console.error("node packages/schema/scripts/gen-json-schema.ts で作り直す");
  process.exit(1);
}
