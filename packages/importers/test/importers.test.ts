import { describe, expect, it } from "vitest";
import { fromMusicBrainz, fromWikidata, mergeUniverse, parseReleaseGroup, parseWorks, renderUniverse, sameDate } from "../src/index.ts";

describe("日付", () => {
  it("MusicBrainz の日付はそのまま、空や不正は null", () => {
    expect(fromMusicBrainz("2001-04-11")).toBe("2001-04-11");
    expect(fromMusicBrainz("2001")).toBe("2001");
    expect(fromMusicBrainz("")).toBeNull();
    expect(fromMusicBrainz("2001-4")).toBeNull();
  });
  it("精度の違いだけなら同じ日付とみなす", () => {
    expect(sameDate("2006", "2006-11-29")).toBe(true);
    expect(sameDate("2003-08-04", "2003-06-04")).toBe(false);
  });
  it("Wikidata は精度で切る", () => {
    expect(fromWikidata("2002-05-29T00:00:00Z", 11)).toBe("2002-05-29");
    expect(fromWikidata("+2002-05-01T00:00:00Z", "10")).toBe("2002-05");
    expect(fromWikidata("2002-01-01T00:00:00Z", 9)).toBe("2002");
    expect(fromWikidata("2000-01-01T00:00:00Z", 8)).toBeNull();
  });
});

const rg = (id: string, title: string, date: string, type = "Single") =>
  parseReleaseGroup({ id, title, "primary-type": type, "secondary-types": [], "first-release-date": date });

describe("全件の一覧", () => {
  const wd = parseWorks([
    { item: { value: "http://www.wikidata.org/entity/Q1" }, itemLabel: { value: "曲A" }, rg: { value: "aaaaaaaa-0000" }, t: { value: "2001-04-12T00:00:00Z" }, p: { value: "11" } },
    { item: { value: "http://www.wikidata.org/entity/Q2" }, itemLabel: { value: "Q2" }, kinds: { value: "シングル|楽曲" } },
    { item: { value: "http://www.wikidata.org/entity/Q3" }, itemLabel: { value: "曲C" }, rg: { value: "cccccccc-0000" } },
  ]);

  it("ラベルのない項目は null、種類は並べ替える", () => {
    expect(wd[1]).toMatchObject({ qid: "Q2", label: null, kinds: ["シングル", "楽曲"] });
  });

  it("P436 で結び、日付の違い・片方だけ・登録済みを示す", () => {
    const rows = mergeUniverse([rg("aaaaaaaa-0000", "曲A", "2001-04-11"), rg("bbbbbbbb-0000", "曲B", "2002")], wd, [
      { id: "release-groups/a", musicbrainz: "aaaaaaaa-0000" },
    ]);
    expect(rows.map((r) => [r.title, Boolean(r.mb), r.wd?.qid ?? null, r.registered, r.notes])).toEqual([
      ["曲A", true, "Q1", "release-groups/a", ["初出の日付が違う"]],
      ["曲B", true, null, null, []],
      ["Q2", false, "Q2", null, ["MusicBrainz との対応がない"]],
      ["曲C", false, "Q3", null, ["MusicBrainz では松浦の名義の一覧にない"]],
    ]);
    const md = renderUniverse(rows, "2026-12-04");
    expect(md).toContain("登録済み 1");
    expect(md).toContain("`release-groups/a`");
  });
});
