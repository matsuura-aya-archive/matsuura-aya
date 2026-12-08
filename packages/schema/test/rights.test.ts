import { describe, expect, it } from "vitest";
import { chartTableRows, longBracketQuotes, privateOverlap, shingles, textUnits, verseLikeRuns } from "../src/index.ts";

describe("権利の検査", () => {
  it("100 字を超えるかぎかっこを見つける", () => {
    expect(longBracketQuotes(`「${"あ".repeat(101)}」と「短い」`)).toEqual([101]);
    expect(longBracketQuotes(`『${"あ".repeat(100)}』`)).toEqual([]);
  });

  it("短い行が 6 行続くと歌詞らしいとみなす。箇条書きと文は除く", () => {
    const verse = ["一行目", "二行目", "三行目", "四行目", "五行目", "六行目"].join("\n");
    expect(verseLikeRuns(`前置き。\n${verse}`)).toEqual([2]);
    expect(verseLikeRuns(verse.split("\n").map((l) => `- ${l}`).join("\n"))).toEqual([]);
    expect(verseLikeRuns(verse.split("\n").map((l) => `${l}。`).join("\n"))).toEqual([]);
  });

  it("順位で始まる表の行を数える", () => {
    const table = Array.from({ length: 10 }, (_, i) => `| ${i + 1} | 曲 | 歌手 |`).join("\n");
    expect(chartTableRows(`| 順位 | 曲 | 歌手 |\n|---|---|---|\n${table}`)).toBe(10);
  });

  it("非公開の本文と 40 字以上一致する文を見つける。ID・URL・引用は見ない", () => {
    const priv = `前文。${"これは出典の本文にある長い文章で、そのまま写すと転載になるので要約して書く必要がある。"}後文。`;
    const set = shingles(priv);
    const copied = textUnits({ id: "x/y", body: "これは出典の本文にある長い文章で、そのまま写すと転載になるので要約して書く必要がある。" });
    expect(privateOverlap(copied, set)?.path).toBe("body");
    const own = textUnits({ body: "出典の本文を要約した。", excerpt: priv, url: `https://example.com/${priv}` });
    expect(privateOverlap(own, set)).toBeUndefined();
  });
});
