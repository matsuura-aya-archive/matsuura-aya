import { describe, expect, it } from "vitest";
import {
  attachRegistered,
  splitVersion,
  renderParticipations,
  splitCreditValue,
  attachWikipedia,
  decodeHtml,
  groupPages,
  normalizeUrl,
  parseCdx,
  snapshotUrl,
  sourcePageKeys,
  fromMusicBrainz,
  parseWorksList,
  similarity,
  stripMarkup,
  fromWikidata,
  mergeUniverse,
  parseDetailPage,
  parseListPage,
  ufwDate,
  parseRelease,
  parseReleaseGroup,
  parseUfw,
  parseWorks,
  renderUniverse,
  renderUnits,
  creditHasName,
  Existing,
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

describe("Wikipedia", () => {
  const wikitext = `== 作品 ==
=== シングル ===
# [[曲A (曲)|曲A]]<ref>{{Cite web|url=x}}</ref>（2001年4月11日）
#* 注記の行
=== その他参加作品 ===
{| class="wikitable"
|-
!発売日
!曲名
!収録された作品
|-
|style="white-space:nowrap" | 2002年5月22日
|「[[歌]]」
|[[作品集#2|作品集 2]]
|}
=== DVD/VHS（シングル） ===
# シングルV・曲A（2001年4月18日）
=== 関係のない節 ===
# 無視する（2001年1月1日）`;

  it("節の箇条書きと表から題名と日付を取る", () => {
    expect(stripMarkup("[[a|b]]<ref>x</ref>{{t}} ''c''")).toBe("b c");
    expect(parseWorksList(wikitext, ["シングル", "その他参加作品", "DVD/VHS（シングル）"])).toEqual([
      { section: "シングル", title: "曲A", date: "2001-04-11" },
      { section: "その他参加作品", title: "作品集 2", date: "2002-05-22", songs: "「歌」" },
      { section: "DVD/VHS（シングル）", title: "シングルV・曲A", date: "2001-04-18" },
    ]);
  });

  it("題名の近さは記号と全角・半角の違いを無視する", () => {
    expect(similarity("ね〜え？", "ね～え?")).toBe(1);
    expect(similarity("曲A", "まったく別")).toBe(0);
  });

  it("映像の節の項目を音源の行に結ばず、結べないものは漏れの候補にする", () => {
    const cd = parseUfw({ id: 1, title: "曲A", releaseName: "松浦亜弥", date: "2001-04-11", categoryLabel: "CDシングル", catalogNo: "EPCE-1", link: "/release/1/" });
    const v = parseUfw({ id: 2, title: "シングルV「曲A」", releaseName: "松浦亜弥", date: "2001-04-11", categoryLabel: "DVDシングルV", catalogNo: "EPBE-1", link: "/release/2/" });
    const rows = mergeUniverse([], [], [], { releases: [cd, v], mbReleases: [] });
    const items = parseWorksList(wikitext, ["シングル", "その他参加作品", "DVD/VHS（シングル）"]);
    const out = attachWikipedia(rows, items);
    const byTitle = Object.fromEntries(out.map((r) => [r.title, [(r.wikipedia ?? []).map((w) => w.section), r.notes.at(-1)]]));
    expect(byTitle["曲A"]![0]).toEqual(["シングル"]);
    expect(byTitle["シングルV「曲A」"]).toEqual([["DVD/VHS（シングル）"], "Wikipedia の日付（2001-04-18）が違う"]);
    expect(byTitle["作品集 2（「歌」）"]![1]).toBe("Wikipedia にだけある（漏れの候補）");
  });

  it("ユニットの一覧をユニットごとの節にする", () => {
    const rows = mergeUniverse([rg("mb1", "Thanks!", "2006-09-13")], [], [{ id: "release-groups/thanks", musicbrainz: "mb1" }], { releases: [], mbReleases: [] });
    const md = renderUnits([{ id: "groups/gam", name: "GAM", rows }], "2026-12-07");
    expect(md).toContain("## GAM（`groups/gam`）");
    expect(md).toContain("件数: 1（登録済み 1）");
    expect(md).toContain("`release-groups/thanks`");
  });

  it("題名の欄が媒体の説明の項目は、曲名が同じ行に結ぶ", () => {
    const rows = mergeUniverse([rg("mb1", "ふたり大阪", "2011-03-30")], [], [], { releases: [], mbReleases: [] });
    const items = [
      { section: "その他参加作品", title: "着うたなどDL販売のみ", date: "2011-03-18", songs: "「ふたり大阪」" },
      { section: "その他参加作品", title: "作品集", date: "2011-03-18", songs: "「ふたり大阪」、「別の歌」" },
    ];
    const out = attachWikipedia(rows, items);
    expect(out.map((r) => [r.title, (r.wikipedia ?? []).map((w) => w.title), r.notes])).toEqual([
      ["作品集（「ふたり大阪」、「別の歌」）", ["作品集"], ["Wikipedia にだけある（漏れの候補）"]],
      ["ふたり大阪", ["着うたなどDL販売のみ"], ["Wikipedia の日付（2011-03-18）が違う"]],
    ]);
  });

  it("外部の ID で結べない行を、登録済みの作品に題名と日付で結ぶ", () => {
    const row = (title: string, date: string | null, songs?: string) => ({
      title,
      kind: "その他参加作品",
      mb: null,
      wd: null,
      official: [],
      wikipedia: [{ section: "その他参加作品", title, date, songs: songs ?? null } as never],
      registered: null,
      notes: ["Wikipedia にだけある（漏れの候補）"],
    });
    const out = attachRegistered(
      [row("Precious Days (竹内まりやのアルバム)", "2024-10-16", "「Subject:さようなら」"), row("別の作品", "2024-10-16"), row("ふたり", null)],
      [{ id: "release-groups/precious-days", name: "Precious Days", date: "2024-10-16" }, { id: "release-groups/futari", name: "ふたり大阪", date: "2011-03-30" }],
    );
    expect(out.map((r) => r.registered)).toEqual(["release-groups/precious-days", null, null]);
    expect(out[0]!.notes).toEqual([]);
  });
});

describe("公式の個別のページ", () => {
  // 実際のページの部品の並びを模した最小の HTML（本文は写さない）
  const track = (no: number, title: string, notes: string) =>
    `<div class="TrackListItem"><div class="paragraph-md TrackListItem__index">${no}<!-- -->.</div><div class="TrackListItem__title"><span><span class="">${title}</span></span></div><div class="paragraph-sm TrackListItem__duration">03:00</div><div data-toggle-target="x" class="toggleTarget TrackListItem__notes" aria-hidden="true"><div class="pt-1">${notes}</div></div></div>`;
  const disc = (media: string, catalog: string, tracks: string) =>
    `<div class="ReleaseEdition__headline"><div class="paragraph-sm ReleaseEdition__mediaType">${media}</div><div class="paragraph text-blueGray-300">${catalog}</div><div class="ml-auto"></div></div><div class="TrackList__head paragraph-sm"><div class="paragraph-xs text-blueGray-300">収録内容</div></div><div class="TrackList__content">${tracks}</div>`;
  const html = `<span class="StatusLabel StatusLabel--category">CDシングル</span></div>
    <h1 class="ReleaseHead__mainName">
      曲A &amp; B
    </h1>
    <div class="paragraph-sm">
      松浦亜弥
    </div>
    <dl class="contents"><dt>発売日:</dt>
      <dd>
        2001.4.11
      </dd></dl>
    <dl class="contents"><dt>レーベル: </dt><dd>zetima</dd></dl>
    <div class="ReleaseEdition "><div class="ReleaseEdition__name"><h2 class="x">初回盤</h2></div>${disc("CD", "EPCE-1", track(1, "曲A", '<span class="pr-[1em]">作詞：<!-- -->つんく</span><span class="pr-[1em]">歌：<!-- -->松浦亜弥</span>') + track(2, "曲A（Instrumental）", ""))}${disc("DVD", "付属DVD", track(1, "映像", '<span class="pr-[1em]">出演：<!-- -->松浦亜弥</span>'))}</div>
    <div class="ReleaseEdition "><div class="ReleaseEdition__name"><h2 class="x">通常盤</h2></div>${disc("CD", "EPCE-2", track(1, "曲A", ""))}</div>`;

  it("発売日、レーベル、版ごとのディスクと曲順・クレジットを読む", () => {
    const d = parseDetailPage(html, "https://up-front-works.jp/release/1/");
    expect(d).toMatchObject({ title: "曲A & B", artist: "松浦亜弥", category: "CDシングル", date: "2001-04-11", label: "zetima" });
    expect(d.editions.map((e) => [e.name, e.discs.map((x) => `${x.media} ${x.catalog} ${x.groups[0]!.tracks.length}`)])).toEqual([
      ["初回盤", ["CD EPCE-1 2", "DVD 付属DVD 1"]],
      ["通常盤", ["CD EPCE-2 1"]],
    ]);
    expect(d.editions[0]!.discs[0]!.groups[0]!.tracks[0]).toEqual({
      no: 1,
      title: "曲A",
      duration: "03:00",
      credits: [
        { label: "作詞", value: "つんく" },
        { label: "歌", value: "松浦亜弥" },
      ],
    });
    expect(ufwDate("2004.2.4")).toBe("2004-02-04");
  });

  it("作りの違うページは読めないと知らせる", () => {
    expect(() => parseDetailPage("<html></html>", "x")).toThrow();
  });
});

describe("ユニットの曲（D-053）", () => {
  it("松浦がメンバーにいるユニットの歌唱は、松浦の曲と同じに扱う", () => {
    const ex = new Existing([
      { file: "data/groups/gam.md", data: { id: "groups/gam", name: { ja: "GAM" }, members: [{ person: "people/matsuura-aya" }] } },
      { file: "data/groups/melon.md", data: { id: "groups/melon", name: { ja: "メロン記念日" }, members: [{ person: "people/someone" }] } },
    ]);
    expect(ex.singsWithMatsuura("GAM")).toBe(true);
    expect(ex.singsWithMatsuura("松浦亜弥・石井リカ")).toBe(true);
    expect(ex.singsWithMatsuura("メロン記念日")).toBe(false);
    expect(ex.singsWithMatsuura("三人祭･7人祭･10人祭")).toBe(false);
  });

  it("名義を区切った名前で照らし、名前の一部だけの一致は採らない", () => {
    expect(creditHasName("三人祭･7人祭･10人祭", "三人祭")).toBe(true);
    expect(creditHasName("ハロー！プロジェクト モベキマス", "ハロー！プロジェクト")).toBe(false);
    expect(creditHasName("ハロー！プロジェクト モベキマス featuring モーニング娘。", "モーニング娘。")).toBe(true);
    expect(creditHasName("GAM", "GAM")).toBe(true);
  });
});

describe("Wayback の保存ページ", () => {
  it("同じページの書き方の違いをまとめ、HTML だけを残す", () => {
    const rows = parseCdx([
      ["timestamp", "original", "mimetype", "digest"],
      ["20040810232336", "http://www.tsunku.net:80/matsuura_aya.htm", "text/html", "A"],
      ["20041001000000", "http://www.tsunku.net/matsuura_aya.htm", "text/html", "A"],
      ["20050101000000", "https://tsunku.net/matsuura_aya.htm", "text/html", "B"],
      ["20050101000000", "http://www.tsunku.net/img/a.jpg", "image/jpeg", "C"],
      ["20100704082055", "http://www.tsunku.net/pw_Music.php?@PS@=none&@Artist_ID@=10", "text/html", "D"],
      ["20250911154642", "https://www.tsunku.net/producework.php?inc=04&%40DB_ID%40=1", "text/html", "E"],
    ]);
    const pages = groupPages(rows);
    expect(pages.map((p) => [p.key, p.first, p.last, p.captures])).toEqual([
      ["tsunku.net/matsuura_aya.htm", "20040810232336", "20050101000000", 3],
      ["tsunku.net/producework.php?inc=04&@DB_ID@=1", "20250911154642", "20250911154642", 1],
      ["tsunku.net/pw_Music.php?@PS@=none&@Artist_ID@=10", "20100704082055", "20100704082055", 1],
    ]);
    expect(pages[0]!.original).toBe("https://tsunku.net/matsuura_aya.htm");
    expect(pages[0]!.versions.map((v) => v.timestamp)).toEqual(["20040810232336", "20050101000000"]);
    expect(groupPages(rows, /matsuura/).length).toBe(1);
    expect(normalizeUrl("http://www.tsunku.net:80/pw_Music.php?")).toBe("tsunku.net/pw_Music.php");
  });

  it("出典の url と wayback から、指しているページを取り出す", () => {
    expect(sourcePageKeys("https://www.helloproject.com/aya/", "https://web.archive.org/web/20040810232336/http://www.tsunku.net:80/matsuura_aya.htm")).toEqual([
      "helloproject.com/aya/",
      "tsunku.net/matsuura_aya.htm",
    ]);
    expect(sourcePageKeys(null, "https://web.archive.org/web/20040810232336id_/http://tsunku.net/a.htm")).toEqual(["tsunku.net/a.htm"]);
  });

  it("文字コードを meta か中身で判定する", () => {
    const sjis = new Uint8Array([0x8f, 0xbc, 0x89, 0x59]); // 「松浦」の Shift_JIS
    expect(decodeHtml(sjis)).toBe("松浦");
    expect(decodeHtml(new TextEncoder().encode('<meta charset="utf-8">松浦'))).toBe('<meta charset="utf-8">松浦');
    expect(snapshotUrl("20040810232336", "http://tsunku.net/a.htm", true)).toBe("https://web.archive.org/web/20040810232336id_/http://tsunku.net/a.htm");
  });
});

describe("クレジットの値を名前ごとに分ける", () => {
  it("「ラベル:名前」を役割と note にし、区切りで名前を分ける", () => {
    expect(splitCreditValue("arranger", "斎藤悠弥/ホーンアレンジ:竹上良成")).toEqual([
      { role: "arranger", as: "斎藤悠弥" },
      { role: "arranger", as: "竹上良成", note: "ホーンアレンジ" },
    ]);
    expect(splitCreditValue("arranger", "鈴木俊介/ｽﾄﾘﾝｸﾞｽｱﾚﾝｼﾞ:村山達哉")[1]).toEqual({ role: "arranger", as: "村山達哉", note: "ストリングスアレンジ" });
    expect(splitCreditValue("lyricist", "B.Sidran,L.Sidran/日本語詞:音羽志保")).toEqual([
      { role: "lyricist", as: "B.Sidran" },
      { role: "lyricist", as: "L.Sidran" },
      { role: "lyricist", as: "音羽志保", note: "日本語詞" },
    ]);
    expect(splitCreditValue("arranger", "Remix:平田祥一郎")).toEqual([{ role: "other", as: "平田祥一郎", note: "Remix" }]);
    expect(splitCreditValue("arranger", "Leo.Sidran/ホーンアレンジ:")).toEqual([{ role: "arranger", as: "Leo.Sidran" }]);
    expect(splitCreditValue("arranger", "たいせー&小西貴雄")).toEqual([{ role: "arranger", as: "たいせー&小西貴雄" }]);
    expect(splitCreditValue("composer", "つんく")).toEqual([{ role: "composer", as: "つんく" }]);
  });
});

describe("参加作品の一覧（D-054）", () => {
  it("1 つの表にし、登録済みの数を出す", () => {
    const rows = mergeUniverse([rg("mb9", "プッチベスト3", "2002-12-18")], [], [{ id: "release-groups/epce-5193", musicbrainz: "mb9" }], { releases: [], mbReleases: [] });
    const md = renderParticipations(rows, "2026-12-07", 407);
    expect(md).toContain("件数: 1（登録済み 1）");
    expect(md).toContain("407 件の個別のページ");
    expect(md).toContain("`release-groups/epce-5193`");
  });
});

describe("ベスト盤の【】の注記", () => {
  it("曲名の後ろの【○○セレクト】を外し、題名が【】だけなら残す", () => {
    expect(splitVersion("♡桃色片想い♡【岡村美波セレクト】").base).toBe("♡桃色片想い♡");
    expect(splitVersion("可能性の道(2005 Version)【小野田紗栞セレクト】", "可能性の道")).toEqual({ base: "可能性の道", version: "other", label: "2005 Version" });
    expect(splitVersion("【浪花エンジェルズ】").base).toBe("【浪花エンジェルズ】");
  });
});
