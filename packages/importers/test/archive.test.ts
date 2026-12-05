import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { archivable, extensionFor, hasPrivateCopy, nearAccessed, planArchive, setField, snapshotTimestamp } from "../src/archive.ts";

const src = (id: string, url: string | null, wayback: string | null = null) => ({ id, file: `${id}.md`, url, wayback, private_copy: false, accessed: "2026-12-05" });

describe("出典の保存", () => {
  it("X の投稿と http(s) 以外は対象にしない", () => {
    expect(archivable("https://natalie.mu/music/news/1")).toBe(true);
    expect(archivable("https://x.com/a/status/1")).toBe(false);
    expect(archivable(null)).toBe(false);
    expect(archivable("ftp://example.com/")).toBe(false);
  });

  it("写しのないもの、Wayback のないものを分ける", () => {
    const plan = planArchive(
      [src("sources/a", "https://a.example/"), src("sources/b", "https://b.example/", "https://web.archive.org/web/20260101000000/https://b.example/"), src("sources/c", "https://x.com/c")],
      (id) => id === "sources/b",
    );
    expect(plan.copy.map((s) => s.id)).toEqual(["sources/a"]);
    expect(plan.wayback.map((s) => s.id)).toEqual(["sources/a"]);
  });

  it("非公開の写しのフォルダが空なら、写しはないとみなす", () => {
    const root = mkdtempSync(join(tmpdir(), "aya-archive-"));
    mkdirSync(join(root, "sources", "a"), { recursive: true });
    mkdirSync(join(root, "sources", "b"), { recursive: true });
    writeFileSync(join(root, "sources", "b", "2026-12-05.html"), "x");
    expect(hasPrivateCopy(root, "sources/a")).toBe(false);
    expect(hasPrivateCopy(root, "sources/b")).toBe(true);
    expect(hasPrivateCopy(root, "sources/c")).toBe(false);
    rmSync(root, { recursive: true, force: true });
  });

  it("null・false の行だけを書き換える", () => {
    const text = "---\nid: sources/a\nwayback: null\nprivate_copy: false\n---\n";
    const next = setField(setField(text, "wayback", "https://web.archive.org/web/20261205000000/https://a.example/"), "private_copy", "true");
    expect(next).toContain("wayback: https://web.archive.org/web/20261205000000/https://a.example/\n");
    expect(next).toContain("private_copy: true\n");
    expect(setField("wayback: https://web.archive.org/web/1/x\n", "wayback", "y")).toBe("wayback: https://web.archive.org/web/1/x\n");
  });

  it("保存の時刻と取得日の近さ、拡張子", () => {
    expect(snapshotTimestamp("https://web.archive.org/web/20261205123456/https://a.example/")).toBe("20261205123456");
    expect(nearAccessed("20261120000000", "2026-12-05")).toBe(true);
    expect(nearAccessed("20200101000000", "2026-12-05")).toBe(false);
    expect(extensionFor("text/html; charset=utf-8")).toBe("html");
    expect(extensionFor(null)).toBe("txt");
  });
});
