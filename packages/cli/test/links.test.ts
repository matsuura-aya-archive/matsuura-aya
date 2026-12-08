import { describe, expect, it } from "vitest";
import { linkTargets, renderLinkReport } from "../src/links.ts";

describe("外部リンクの検査", () => {
  it("Wayback の保存のない出典の URL と配信のリンクだけを集める", () => {
    const e = (data: Record<string, unknown>) => ({ file: `data/${String(data.id)}.md`, data });
    const t = linkTargets([
      e({ id: "sources/a", type: "source", url: "https://example.com/a", wayback: null }),
      e({ id: "sources/b", type: "source", url: "https://example.com/b", wayback: "https://web.archive.org/web/1/https://example.com/b" }),
      e({ id: "recordings/r", type: "recording", streaming: { apple_music: "https://music.apple.com/jp/album/x/1?i=2", youtube: "abc" } }),
    ]);
    expect(t.map((x) => x.url)).toEqual(["https://example.com/a", "https://music.apple.com/jp/album/x/1?i=2", "https://www.youtube.com/watch?v=abc"]);
  });

  it("断られたものは切れたものに数えない", () => {
    const out = renderLinkReport([
      { url: "https://x/1", from: ["sources/x"], ok: true, blocked: true, status: 403 },
      { url: "https://x/2", from: ["sources/y"], ok: false, blocked: false, status: 404 },
    ]);
    expect(out).toContain("切れているもの 1 件（自動の取得を断られて確かめられないもの 1 件は除く）");
    expect(out).toContain("| https://x/2 | 404 | `sources/y` |");
  });
});
