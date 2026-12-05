import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ENTITY_TYPES, SCHEMAS, loadDataset, parseEntityText, validateDataset } from "@aya/schema";
import { classify } from "../src/classify.ts";
import { buildFolderIndexes, staleIndexes, writeIndexes } from "../src/folder-index.ts";

const repoRoot = join(import.meta.dirname, "../../..");

describe("雛形", () => {
  it.each(ENTITY_TYPES)("%s の雛形は YAML として読め、未記入の箇所だけが誤りになる", (type) => {
    const text = readFileSync(join(repoRoot, "templates", `${type}.md`), "utf8")
      .replaceAll("{{id}}", `${type === "news" ? "news" : "x"}/sample`)
      .replaceAll("{{today}}", "2026-12-04")
      .replaceAll("{{name}}", '"名前"');
    const parsed = parseEntityText(text);
    expect(parsed).toHaveProperty("data");
    const data = (parsed as { data: Record<string, unknown> }).data;
    expect(data.type).toBe(type);
    const result = SCHEMAS[type].safeParse(data);
    // 未記入の出典・参照・日付・必須の文章だけが誤りになる
    const allowed = new Set(["id", "sources", "date", "description", "summary", "url", ...Object.keys(data).filter((k) => data[k] === "" || String(data[k]).endsWith("/"))]);
    const unexpected = result.success ? [] : result.error.issues.filter((i) => !allowed.has(String(i.path[0])));
    expect(unexpected).toEqual([]);
  });
});

describe("レビュー判定", () => {
  let root: string;
  const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" });
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  const source = (slug: string, rank: string) => `---
id: sources/${slug}
type: source
title: ${slug}
kind: web
reliability: ${rank}
url: https://example.com/${slug}
updated: 2026-12-04
---
`;
  const work = (name: string, src: string) => `---
id: works/song
type: work
name: { ja: ${name} }
sources:
  - { ref: sources/${src}, supports: [name] }
updated: 2026-12-04
---
`;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "aya-classify-"));
    git("init", "-q", "-b", "main");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "test");
    cpSync(join(repoRoot, "templates"), join(root, "templates"), { recursive: true });
    write("data/sources/official.md", source("official", "A"));
    write("data/sources/wiki.md", source("wiki", "C"));
    write("data/works/song.md", work("曲", "official"));
    git("add", "-A");
    git("commit", "-q", "-m", "base");
    git("checkout", "-q", "-b", "pr");
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("A・B の出典で支えたデータだけの変更は自動", () => {
    write("data/works/song.md", work("曲名", "official"));
    expect(classify({ root, base: "main" })).toMatchObject({ decision: "auto", reasons: [] });
  });

  it("C の出典だけの項目は要確認", () => {
    write("data/works/song.md", work("曲名", "wiki"));
    const r = classify({ root, base: "main" });
    expect(r.decision).toBe("review");
    expect(r.reasons.map((x) => x.code)).toContain("unverified");
  });

  it("出典を A から C に差し替えただけでも要確認", () => {
    write("data/works/song.md", work("曲", "wiki"));
    expect(classify({ root, base: "main" }).reasons.map((x) => x.code)).toContain("unverified");
  });

  it("データ以外の変更、削除、新しい種類、巡回のブランチは要確認", () => {
    write("docs/x.md", "x");
    write(".github/workflows/x.yml", "x");
    rmSync(join(root, "data/sources/wiki.md"));
    write(
      "data/venues/hall.md",
      `---
id: venues/hall
type: venue
name: { ja: ホール }
sources:
  - { ref: sources/official, supports: [name] }
updated: 2026-12-04
---
`,
    );
    const codes = classify({ root, base: "main", branch: "claude/sweep-2026-12-05" }).reasons.map((x) => x.code);
    expect(codes).toEqual(expect.arrayContaining(["non-data", "workflow", "deleted", "new-type", "sweep-branch"]));
  });

  it("検査の誤りがあれば要確認", () => {
    write("data/works/song.md", work("曲", "nothing"));
    expect(classify({ root, base: "main" }).reasons.map((x) => x.code)).toContain("invalid");
  });

  const indexes = () => {
    const { entities, errors } = loadDataset(root);
    return buildFolderIndexes(validateDataset(entities, errors));
  };

  it("作り直した索引は自動、手で書き換えた索引は要確認", () => {
    write("data/works/song.md", work("曲名", "official"));
    writeIndexes(root, indexes());
    expect(classify({ root, base: "main" })).toMatchObject({ decision: "auto", reasons: [] });
    write("data/works/README.md", "# 手で書いた\n");
    const r = classify({ root, base: "main" });
    expect(r.reasons).toEqual([expect.objectContaining({ code: "stale-index", file: "data/works/README.md" })]);
  });

  it("索引は名前・状態を載せ、古い索引と要らない索引を見つける", () => {
    const expected = indexes();
    expect([...expected.keys()].sort()).toEqual(["data/README.md", "data/sources/README.md", "data/works/README.md"]);
    expect(expected.get("data/works/README.md")).toContain("| [曲](song.md) | 確認済み |");
    expect(expected.get("data/README.md")).toContain("| [works](works/README.md) | 楽曲 | 1 |");
    expect(staleIndexes(root, expected).map((s) => s.reason)).toEqual(["missing", "missing", "missing"]);
    writeIndexes(root, expected);
    expect(staleIndexes(root, expected)).toEqual([]);
    write("data/venues/README.md", "x");
    expect(staleIndexes(root, expected)).toEqual([{ file: "data/venues/README.md", reason: "extra" }]);
  });
});
