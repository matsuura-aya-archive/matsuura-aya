import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseEntityText, validateDataset, type EntityFile } from "@aya/schema";
import { collectRefs, searchText, writeExport } from "../src/export.ts";

function entity(file: string, text: string): EntityFile {
  const parsed = parseEntityText(text);
  if (!("data" in parsed)) throw new Error(parsed.error);
  return { file, data: parsed.data };
}

const SOURCE = entity(
  "data/sources/official.md",
  `---
id: sources/official
type: source
title: "公式"
kind: web
reliability: A
url: https://example.com/
wayback: null
private_copy: false
publisher: 公式
published: null
accessed: 2026-12-14
locator: null
updated: 2026-12-14
---
`,
);

const WORK = entity(
  "data/works/momoiro.md",
  `---
id: works/momoiro
type: work
name: { ja: "桃色片想い" }
credits:
  - { role: lyricist, as: つんく }
  - { role: composer, as: つんく }
sources:
  - { ref: sources/official, supports: [name, credits] }
updated: 2026-12-14
---
`,
);

const COVER = entity(
  "data/cultural-references/cover-x.md",
  `---
id: cultural-references/cover-x
type: cultural-reference
name: { ja: "誰か「桃色片想い」" }
kind: cover
subject: "誰か"
date: 2010-01-01
targets: [works/momoiro]
basis: commercial
description: "誰かが歌ったカバー"
sources:
  - { ref: sources/official, supports: [name, kind, subject, date, targets, basis, description, body] }
updated: 2026-12-14
---

本文の説明。
`,
);

describe("aya export", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "aya-export-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("参照は存在する実体の ID だけを、項目のパス付きで拾う", () => {
    const ids = new Set(["works/momoiro", "sources/official"]);
    const refs = collectRefs("cultural-references/cover-x", { ...COVER.data, note: "works/none" }, ids);
    expect(refs).toEqual([
      { src: "cultural-references/cover-x", path: "targets[0]", dst: "works/momoiro" },
      { src: "cultural-references/cover-x", path: "sources[0].ref", dst: "sources/official" },
    ]);
  });

  it("全文検索の文章に ID・URL・出典を入れず、本文を入れる", () => {
    const text = searchText(COVER.data, new Set(["works/momoiro"]));
    expect(text).toContain("誰かが歌ったカバー");
    expect(text).toContain("本文の説明。");
    expect(text).not.toContain("works/momoiro");
    expect(text).not.toContain("sources/official");
  });

  it("SQLite と JSON に、確認状態・参照・全文検索を書き出す", () => {
    const result = validateDataset([SOURCE, WORK, COVER]);
    expect(result.issues.filter((i) => i.level === "error")).toEqual([]);
    const ex = writeExport(dir, dir, result);
    expect(ex.meta.entities).toBe(3);

    const db = new DatabaseSync(join(dir, "aya.sqlite"), { readOnly: true });
    try {
      const row = db.prepare("SELECT name, date, state, body FROM entities WHERE id = ?").get("cultural-references/cover-x");
      expect(row).toMatchObject({ name: "誰か「桃色片想い」", date: "2010-01-01", state: "verified", body: "本文の説明。" });
      // 同じ役割のパスが重なっても、項目ごとに 1 行になる
      const fields = db.prepare("SELECT path, state FROM fields WHERE id = ? ORDER BY ord").all("works/momoiro");
      expect(fields.length).toBe(result.statuses.get("works/momoiro")!.fields.length);
      const back = db.prepare("SELECT src FROM refs WHERE dst = ?").all("works/momoiro");
      expect(back).toEqual([{ src: "cultural-references/cover-x" }]);
      const hits = db.prepare("SELECT id FROM entities_fts WHERE entities_fts MATCH ? ORDER BY id").all("桃色片想");
      expect(hits.map((h) => h.id)).toEqual(["cultural-references/cover-x", "works/momoiro"]);
    } finally {
      db.close();
    }

    const json = JSON.parse(readFileSync(join(dir, "aya.json"), "utf8"));
    expect(json.entities).toHaveLength(3);
    expect(json.entities[0]).toHaveProperty("fields");
  });
});
