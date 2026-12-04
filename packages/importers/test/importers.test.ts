import { describe, expect, it } from "vitest";
import {
  fromMusicBrainz,
  fromWikidata,
  mergeUniverse,
  parseListPage,
  parseRelease,
  parseReleaseGroup,
  parseUfw,
  parseWorks,
  renderUniverse,
  sameDate,
} from "../src/index.ts";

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

describe("公式の一覧", () => {
  it("一覧のページから版と年を読む", () => {
    const html = `<x props="{&quot;versionDir&quot;:[0,&quot;v1-abc&quot;],&quot;years&quot;:[1,[[0,&quot;2001&quot;],[0,&quot;2002&quot;]]]}">`;
    expect(parseListPage(html)).toEqual({ versionDir: "v1-abc", years: ["2001", "2002"] });
    expect(() => parseListPage("<html></html>")).toThrow();
  });

  it("組の品番を分け、品番で MusicBrainz の作品に結ぶ", () => {
    const o1 = parseUfw({ id: 1, title: "曲A", releaseName: "松浦亜弥", date: "2001-04-11", categoryLabel: "CDシングル", catalogNo: "EPCE-1,EPCE-2", link: "/release/1/" });
    const o2 = parseUfw({ id: 2, title: "映像", releaseName: "松浦亜弥", date: "2002-01-01", categoryLabel: "DVD", catalogNo: "EPBE-9", link: "/release/2/" });
    expect(o1.catalogNos).toEqual(["EPCE-1", "EPCE-2"]);
    expect(o1.url).toBe("https://up-front-works.jp/release/1/");
    const mbRel = parseRelease({ id: "r1", title: "曲A", date: "2001-04-12", "label-info": [{ "catalog-number": "EPCE-2" }], "release-group": { id: "aaaaaaaa-0000" } });
    const rows = mergeUniverse([rg("aaaaaaaa-0000", "曲A", "2001-04-12")], [], [], { releases: [o1, o2], mbReleases: [mbRel] });
    expect(rows.map((r) => [r.title, r.official.map((o) => o.id), r.notes])).toEqual([
      ["曲A", [1], ["公式と MusicBrainz で初出の日付が違う"]],
      ["映像", [2], ["MusicBrainz の松浦の作品にない（品番で結べない）"]],
    ]);
  });
});
