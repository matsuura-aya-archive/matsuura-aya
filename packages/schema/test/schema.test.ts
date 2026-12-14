import { describe, expect, it } from "vitest";
import {
  computeCoverage,
  releaseGroupsSungByMatsuura,
  parseUniverse,
  renderCoverage,
  Distribution,
  EdtfDate,
  Performance,
  Production,
  Release,
  ReleaseGroup,
  SCHEMAS,
  computeStatus,
  covers,
  formatPath,
  leaves,
  parseEntityText,
  parsePath,
  requiredLeaves,
  validateDataset,
  type EntityFile,
  type SourceInfo,
} from "../src/index.ts";

const sources = new Map<string, SourceInfo>([
  ["sources/official", { reliability: "A", kind: "web" }],
  ["sources/disc", { reliability: "A", kind: "physical" }],
  ["sources/wiki", { reliability: "C", kind: "web" }],
  ["sources/rumor", { reliability: "D", kind: "web" }],
]);

describe("日付", () => {
  it.each(["2001", "2001-09", "2001-09-05", "2001?", "2001-09-05?", "2001/2008", "2001-04/..", "../2008", "[2002-07-13..2002-07-28]"])(
    "%s を受け付ける",
    (v) => expect(EdtfDate.safeParse(v).success).toBe(true),
  );
  it.each(["01-09-05", "2001-13", "2001-09-32", "../..", "2001/09/05", "200", "[2002-07-13..]", "[..2002-07-28]"])("%s を拒む", (v) =>
    expect(EdtfDate.safeParse(v).success).toBe(false),
  );
});

describe("盤のトラック", () => {
  const release = (tracks: unknown[]) => ({
    id: "releases/x-1",
    type: "release",
    name: { ja: "盤" },
    release_group: "release-groups/x",
    format: "cd",
    tracks,
    sources: [{ ref: "sources/official", supports: ["name"] }],
    updated: "2026-12-04",
  });
  it("recording、work、title のどれか 1 つで曲を指す", () => {
    for (const t of [{ no: 1, recording: "recordings/a" }, { no: 1, work: "works/a" }, { no: 1, title: "曲" }])
      expect(Release.safeParse(release([t])).success).toBe(true);
  });
  it("recording と work を重ねて書くと拒む", () => {
    expect(Release.safeParse(release([{ no: 1, work: "works/a", recording: "recordings/a" }])).success).toBe(false);
    expect(Release.safeParse(release([{ no: 1 }])).success).toBe(false);
  });
  it("章の長さは m:ss で書く", () => {
    const withChapter = (duration: string) => ({ ...release([]), chapters: [{ no: 1, title: "MC", duration }] });
    expect(Release.safeParse(withChapter("10:18")).success).toBe(true);
    expect(Release.safeParse(withChapter("10:78")).success).toBe(false);
  });
});

describe("公演の曲順", () => {
  const performance = (setlist: unknown[], extra: Record<string, unknown> = {}) => ({
    id: "performances/2002-07-x",
    type: "performance",
    kind: "concert",
    date: "[2002-07-13..2002-07-28]",
    setlist,
    sources: [{ ref: "sources/official", supports: ["setlist"] }],
    updated: "2026-12-04",
    ...extra,
  });
  it("楽曲の分からない項目は title で書ける", () => {
    expect(Performance.safeParse(performance([{ order: 1, title: "ふるさとメドレー", section: "medley" }])).success).toBe(true);
    expect(Performance.safeParse(performance([{ order: 1 }])).success).toBe(false);
  });
  it("曲順の根拠は complete か video", () => {
    expect(Performance.safeParse(performance([], { setlist_basis: "video" })).success).toBe(true);
    expect(Performance.safeParse(performance([], { setlist_basis: "guess" })).success).toBe(false);
  });
});

describe("映像商品（D-123）", () => {
  const group = (kind: string, extra: Record<string, unknown> = {}) => ({
    id: "release-groups/x",
    type: "release-group",
    name: { ja: "作品" },
    kind,
    sources: [{ ref: "sources/official", supports: ["name", "kind"] }],
    updated: "2026-12-13",
    ...extra,
  });
  it("名義を省けるのは映像作品だけ", () => {
    expect(ReleaseGroup.safeParse(group("video")).success).toBe(true);
    expect(ReleaseGroup.safeParse(group("single")).success).toBe(false);
    expect(ReleaseGroup.safeParse(group("single", { artist_credit: { text: "松浦亜弥", parts: [{ as: "松浦亜弥" }] } })).success).toBe(true);
  });
  it("制作物から映像作品を指せる", () => {
    const production = {
      id: "productions/x",
      type: "production",
      name: { ja: "映画" },
      kind: "film",
      video: ["release-groups/x"],
      sources: [{ ref: "sources/official", supports: ["name", "kind", "video"] }],
      updated: "2026-12-13",
    };
    expect(Production.safeParse(production).success).toBe(true);
    expect(Production.safeParse({ ...production, video: ["releases/x"] }).success).toBe(false);
  });
});

describe("配信と映像の公開（D-136）", () => {
  const distribution = {
    id: "distributions/x",
    type: "distribution",
    date: "2006-01-25",
    end: "2006-02-28",
    kind: "download",
    platform: "MaXMuse",
    targets: ["works/x"],
    description: "CD の発売に先立って先行配信した",
    sources: [{ ref: "sources/official", supports: ["date", "end", "kind", "platform", "targets", "description"] }],
    updated: "2026-12-14",
  };
  it("日付、種別、場、対象、内容を書ける。名前は要らない", () => {
    expect(Distribution.safeParse(distribution).success).toBe(true);
  });
  it("決まっていない種別や、内容のないものを拒む", () => {
    expect(Distribution.safeParse({ ...distribution, kind: "cd" }).success).toBe(false);
    expect(Distribution.safeParse({ ...distribution, description: "" }).success).toBe(false);
  });
});

describe("番組の放送枠", () => {
  const production = (schedule: unknown[]) => ({
    id: "productions/x",
    type: "production",
    name: { ja: "番組" },
    kind: "tv-program",
    schedule,
    sources: [{ ref: "sources/official", supports: ["name", "kind", "schedule"] }],
    updated: "2026-12-04",
  });
  it("時期ごとに曜日と時刻を書く。深夜は 24 時を超えて書ける", () => {
    expect(Production.safeParse(production([{ as_of: "2001-05", days: ["mon", "fri"], time: "24:35-24:45" }])).success).toBe(true);
  });
  it("曜日のない枠や、誤った時刻を拒む", () => {
    expect(Production.safeParse(production([{ as_of: "2001-05", days: [] }])).success).toBe(false);
    expect(Production.safeParse(production([{ as_of: "2001-05", days: ["sat"], time: "21:50〜22:00" }])).success).toBe(false);
  });
});

describe("パス", () => {
  it("読み書きが往復する", () => {
    for (const p of ["release_date", "name.ja", "tracks[3].title", "tracks[*].credits[lyricist]", "tracks[2.3]"]) {
      expect(formatPath(parsePath(p))).toBe(p);
    }
  });
  it("誤った書き方を拒む", () => {
    for (const p of ["", "tracks[]", "tracks.", "Tracks", "tracks[3]x"]) expect(() => parsePath(p)).toThrow();
  });
  it("祖先と [*] で包含する", () => {
    const target = parsePath("tracks[3].credits[lyricist]");
    expect(covers(parsePath("tracks"), target)).toBe(true);
    expect(covers(parsePath("tracks[*].credits"), target)).toBe(true);
    expect(covers(parsePath("tracks[3]"), target)).toBe(true);
    expect(covers(parsePath("tracks[4]"), target)).toBe(false);
    expect(covers(parsePath("tracks[3].title"), target)).toBe(false);
  });
  it("配列の項目を鍵で指す", () => {
    const data = {
      tracks: [
        { no: 1, title: "A" },
        { disc: 2, no: 1, work: "works/b", credits: [{ role: "lyricist", as: "x" }] },
      ],
      setlist: [{ order: 5, work: "works/a", partial: false }],
      aliases: ["x"],
    };
    expect(leaves(data).map((l) => l.text)).toEqual([
      "tracks[1].no",
      "tracks[1].title",
      "tracks[2.1].disc",
      "tracks[2.1].no",
      "tracks[2.1].work",
      "tracks[2.1].credits[lyricist].role",
      "tracks[2.1].credits[lyricist].as",
      "setlist[5].order",
      "setlist[5].work",
      "aliases",
    ]);
  });
  it("識別子や管理用の値には出典を求めない", () => {
    const data = {
      id: "works/a",
      type: "work",
      name: { ja: "曲", kana: "きょく" },
      aliases: ["x"],
      sources: [],
      updated: "2026-12-04",
    };
    expect(requiredLeaves(data).map((l) => l.text)).toEqual(["name.ja"]);
  });
});

describe("確認状態", () => {
  const base = {
    id: "release-groups/x",
    type: "release-group",
    name: { ja: "作品" },
    kind: "single",
    first_release_date: "2001-09-05",
    updated: "2026-12-04",
  };

  it("A・B があれば確認済み、C だけなら未確認、なければ出典なし", () => {
    const s = computeStatus(
      { ...base, sources: [{ ref: "sources/official", supports: ["name"] }, { ref: "sources/wiki", supports: ["kind"] }] },
      sources,
    );
    const byPath = Object.fromEntries(s.fields.map((f) => [f.path, f.state]));
    expect(byPath).toEqual({ "name.ja": "verified", kind: "unverified", first_release_date: "missing" });
    expect(s.state).toBe("partial");
  });

  it("D は未確認として扱う", () => {
    const s = computeStatus({ ...base, sources: [{ ref: "sources/rumor", supports: ["name", "kind", "first_release_date"] }] }, sources);
    expect(s.state).toBe("unverified");
  });

  it("理由のない食い違いは「食い違いあり」、理由付きで採用したものは確認済み＋注記", () => {
    const sourcesField = [{ ref: "sources/official", supports: ["name", "kind", "first_release_date"] }];
    const values = [
      { value: "2001-09-05", sources: ["sources/official"] },
      { value: "2001-09-06", sources: ["sources/wiki"] },
    ];
    const open = computeStatus({ ...base, sources: sourcesField, conflicts: [{ field: "first_release_date", values }] }, sources);
    expect(open.fields.find((f) => f.path === "first_release_date")!.state).toBe("conflict");

    const resolved = computeStatus(
      {
        ...base,
        sources: sourcesField,
        conflicts: [{ field: "first_release_date", values, adopted: "2001-09-05", reason: "公式を採る" }],
      },
      sources,
    );
    const f = resolved.fields.find((x) => x.path === "first_release_date")!;
    expect(f.state).toBe("verified");
    expect(f.resolvedConflict).toBe("公式を採る");
    expect(resolved.state).toBe("verified");
  });

  it("全項目が現物で支えられたときだけ「現物で確認済み」", () => {
    const some = computeStatus(
      { ...base, sources: [{ ref: "sources/disc", supports: ["name", "kind"] }, { ref: "sources/official", supports: ["first_release_date"] }] },
      sources,
    );
    expect(some.physical).toBe(false);
    const all = computeStatus({ ...base, sources: [{ ref: "sources/disc", supports: ["name", "kind", "first_release_date"] }] }, sources);
    expect(all.physical).toBe(true);
  });

  it("値のない項目を指すパスを見つける", () => {
    const s = computeStatus({ ...base, sources: [{ ref: "sources/official", supports: ["name", "kind", "first_release_date", "series_number"] }] }, sources);
    expect(s.danglingSupports.map((d) => d.path)).toEqual(["series_number"]);
  });
});

describe("読み込み", () => {
  it("frontmatter と本文を分け、年だけの日付を文字列にする", () => {
    const r = parseEntityText("---\nid: news/x\ndate: 2003\n---\n\n本文\n");
    expect(r).toEqual({ data: { id: "news/x", date: "2003", body: "本文" } });
  });
  it("frontmatter がなければ誤り", () => {
    expect(parseEntityText("本文")).toHaveProperty("error");
  });
});

function file(path: string, data: Record<string, unknown>): EntityFile {
  return { file: path, data };
}

describe("データ全体の検査", () => {
  const official = file("data/sources/official.md", {
    id: "sources/official",
    type: "source",
    title: "公式",
    kind: "web",
    reliability: "A",
    url: "https://example.com/",
    updated: "2026-12-04",
  });
  const person = (id: string, extra: Record<string, unknown> = {}) =>
    file(`data/${id}.md`, {
      id,
      type: "person",
      name: { ja: "人" },
      sources: [{ ref: "sources/official", supports: ["name", ...Object.keys(extra)] }],
      updated: "2026-12-04",
      ...extra,
    });

  it("正しいデータには誤りがない", () => {
    const { issues } = validateDataset([official, person("people/matsuura-aya", { birthplace: "兵庫県" })]);
    expect(issues).toEqual([]);
  });

  it("松浦以外の私生活の項目、参照切れ、位置の誤りを見つける", () => {
    const other = person("people/someone", { birthplace: "どこか" });
    const broken = file("data/groups/g.md", {
      id: "groups/other",
      type: "group",
      name: { ja: "G" },
      kind: "group",
      members: [{ person: "people/nobody" }],
      sources: [{ ref: "sources/official", supports: ["name", "kind", "members"] }],
      updated: "2026-12-04",
    });
    const messages = validateDataset([official, other, broken]).issues.map((i) => `${i.file}: ${i.message}`);
    expect(messages).toContain("data/people/someone.md: birthplace は松浦本人にだけ書ける");
    expect(messages).toContain("data/groups/g.md: id はファイルの位置と同じ groups/g にする");
    expect(messages).toContain("data/groups/g.md: 参照先がない: people/nobody");
  });

  it("読み込めない出典を参照する項目は、1 件の誤りにまとめる", () => {
    const user = file("data/groups/g.md", {
      id: "groups/g",
      type: "group",
      name: { ja: "G" },
      kind: "group",
      sources: [{ ref: "sources/broken", supports: ["name", "kind"] }],
      updated: "2026-12-04",
    });
    const loadErrors = [{ file: "data/sources/broken.md", message: "YAML の誤り: x" }];
    const issues = validateDataset([official, user], loadErrors).issues.map((i) => `${i.file}: ${i.message}`);
    expect(issues).toEqual([
      "data/sources/broken.md: YAML の誤り: x",
      "data/groups/g.md: 参照先 sources/broken が読み込めない（先に data/sources/broken.md の誤りを直す）",
    ]);
  });

  it("引用の長さと、非公開のパスの混入を見つける", () => {
    const quote = file("data/quotes/q.md", {
      id: "quotes/q",
      type: "quote",
      speaker: "people/matsuura-aya",
      summary: "短い要旨",
      excerpt: "要旨より長い引用の文章",
      context: "/media/recordings/matsuura-aya-private/sources/x",
      sources: [{ ref: "sources/official", supports: ["speaker", "summary", "excerpt", "context"] }],
      updated: "2026-12-04",
    });
    const messages = validateDataset([official, person("people/matsuura-aya"), quote]).issues.map((i) => i.message);
    expect(messages).toContain("引用は要旨より短くする");
    expect(messages.some((m) => m.startsWith("非公開領域のパス"))).toBe(true);
  });
});

describe("網羅率（coverage）", () => {
  it("全件の一覧の表から、行と登録済みを数える", () => {
    const md = [
      "| 題名 | 種類 | 登録 |",
      "|---|---|---|",
      "| A | Single | `release-groups/a` |",
      "| B | Album |  |",
      "",
      "## 別のユニット",
      "| 題名 | 種類 | 登録 |",
      "|---|---|---|",
      "| C | Single | `release-groups/c` |",
    ].join("\n");
    const u = parseUniverse("テスト", md);
    expect(u).toEqual({ name: "テスト", total: 3, registered: 2, missing: ["B"] });
  });

  it("公演の一覧は日程の行だけを数え、「登録しない」の行と出典の表を除く", () => {
    const md = [
      "| 日付 | 公演・会場 | 出典 | 状態 |",
      "|---|---|---|---|",
      "| 2002-04-07〜06-02 | **ツアー** | W2 | 登録済み `tours/x` |",
      "| 2002-04-07 | 北海道 Zepp Sapporo | W2 | 登録済み `performances/2002-04-07-zepp-sapporo-1` |",
      "| 2002-04-13 | 宮城 Zepp Sendai | W2 | A の出典あり |",
      "| 2002-08-13 | 徳島（中止） | W4 | 登録しない（中止） |",
      "| W2 | https://web.archive.org/web/2002/x |",
    ].join("\n");
    const u = parseUniverse("単独公演の日程（performances.md）", md);
    expect(u).toEqual({ name: "単独公演の日程（performances.md）", total: 2, registered: 1, missing: ["2002-04-13 宮城 Zepp Sendai"] });
  });

  it("日付の分からない「出典探し」の行を未登録として数え、見出しと子の行は 1 つにする", () => {
    const md = [
      "| 2002-08（日程は不明） | **サマーライブ** | W4 | 出典探し |",
      "| 2009-09〜（終了日は不明） | **秋のツアー** | W26 | 出典探し。10-04 の 1 日だけ登録済み |",
      "| 2009-10-04 | 東京 会場 | W26 | 登録済み `performances/2009-10-04-x` |",
      "| 2009-09〜10（ほかの日程） | 日程と会場は未取得 | なし | 出典探し |",
      "| 2010-09-11〜09-12 | **ライブ** | W30 | 登録済み `tours/y` |",
    ].join("\n");
    const u = parseUniverse("単独公演の日程（performances.md）", md);
    expect(u.total).toBe(3);
    expect(u.registered).toBe(1);
    expect(u.missing).toEqual(["2002-08（日程は不明） **サマーライブ**", "2009-09〜10（ほかの日程） 日程と会場は未取得"]);
  });

  it("ツアーごとに曲順のない公演を数える。番組の歌唱は除く", () => {
    const entities = [
      { file: "data/tours/t.md", data: { id: "tours/t", type: "tour", name: { ja: "T" } } },
      { file: "data/performances/a.md", data: { id: "performances/a", type: "performance", kind: "concert", tour: "tours/t", setlist: [{ order: 1, title: "x", performers: ["people/m"] }] } },
      { file: "data/performances/b.md", data: { id: "performances/b", type: "performance", kind: "concert", tour: "tours/t" } },
      { file: "data/performances/c.md", data: { id: "performances/c", type: "performance", kind: "tv" } },
    ];
    const c = computeCoverage(entities, new Map(), []);
    expect(c.setlists).toEqual([{ tour: "tours/t", name: "T", performances: 2, withSetlist: 1 }]);
    const perf = c.fields.find((f) => f.type === "performance")!;
    expect(perf.fields.find((f) => f.label === "曲順")).toEqual({ label: "曲順", filled: 1, total: 3 });
  });

  it("項目の埋まり方とクレジットの結び付きを数える", () => {
    const entities = [
      { file: "data/works/a.md", data: { id: "works/a", type: "work", name: { ja: "A", kana: "えー" }, credits: [{ role: "lyricist", ref: "people/x", as: "X" }, { role: "composer", as: "Y" }] } },
      { file: "data/works/b.md", data: { id: "works/b", type: "work", name: { ja: "B", kana: null }, credits: [] } },
      { file: "data/sources/s.md", data: { id: "sources/s", type: "source", reliability: "A", wayback: "https://web.archive.org/x", private_copy: true } },
      // 楽曲は松浦が歌うものだけを数える（D-077）。どちらも松浦の名義の音源がある
      { file: "data/recordings/a.md", data: { id: "recordings/a", type: "recording", work: "works/a", artist_credit: { text: "松浦亜弥", parts: [{ ref: "people/matsuura-aya" }] } } },
      { file: "data/recordings/b.md", data: { id: "recordings/b", type: "recording", work: "works/b", artist_credit: { text: "松浦亜弥", parts: [{ ref: "people/matsuura-aya" }] } } },
    ];
    const c = computeCoverage(entities, new Map(), []);
    const work = c.fields.find((f) => f.type === "work")!;
    expect(work.fields.find((f) => f.label === "読み")).toEqual({ label: "読み", filled: 1, total: 2 });
    expect(work.fields.find((f) => f.label === "作曲")).toEqual({ label: "作曲", filled: 1, total: 2 });
    expect(c.credits).toEqual({ total: 2, linked: 1 });
    expect(c.sources).toEqual({ total: 1, byRank: { A: 1 }, wayback: 1, privateCopy: 1 });
    expect(renderCoverage(c)).toContain("| 人物に結んだクレジット | 1 / 2 | 50% |");
  });

  it("作品・盤・音源・楽曲は、松浦が歌うものだけを数える（D-092、D-077、D-115）", () => {
    const mine = { text: "松浦亜弥", parts: [{ ref: "people/matsuura-aya" }] };
    const other = { text: "ほかの歌手", parts: [{ ref: "people/other" }] };
    const entities = [
      { file: "data/release-groups/m.md", data: { id: "release-groups/m", type: "release-group", artist_credit: mine } },
      { file: "data/release-groups/o.md", data: { id: "release-groups/o", type: "release-group", artist_credit: other } },
      { file: "data/release-groups/va.md", data: { id: "release-groups/va", type: "release-group", artist_credit: { text: "V.A.", parts: [] } } },
      { file: "data/releases/va.md", data: { id: "releases/va", type: "release", release_group: "release-groups/va", tracks: [{ no: 1, recording: "recordings/m" }] } },
      { file: "data/recordings/m.md", data: { id: "recordings/m", type: "recording", work: "works/m", artist_credit: mine } },
      { file: "data/recordings/o.md", data: { id: "recordings/o", type: "recording", work: "works/o", artist_credit: other } },
      { file: "data/works/m.md", data: { id: "works/m", type: "work" } },
      { file: "data/works/o.md", data: { id: "works/o", type: "work" } },
    ];
    expect([...releaseGroupsSungByMatsuura(entities)].sort()).toEqual(["release-groups/m", "release-groups/va"]);
    const c = computeCoverage(entities, new Map(), []);
    expect(c.states.find((s) => s.type === "release-group")?.total).toBe(2);
    expect(c.states.find((s) => s.type === "work")?.total).toBe(1);
    // 盤は松浦が歌う作品の盤だけ、音源は松浦かそのグループの名義のものだけ（D-115）
    expect(c.states.find((s) => s.type === "release")?.total).toBe(1);
    expect(c.states.find((s) => s.type === "recording")?.total).toBe(1);
  });
});

describe("出典の利用条件（D-109）", () => {
  const ndl = {
    id: "sources/ndl-x", type: "source", title: "国立国会図書館サーチ: x", kind: "import", reliability: "B",
    url: "https://ndlsearch.ndl.go.jp/books/R100000002-I000003048666", updated: "2026-12-12",
  };
  it("国立国会図書館サーチの書誌には license が要る", () => {
    expect(SCHEMAS.source.safeParse(ndl).success).toBe(false);
    expect(SCHEMAS.source.safeParse({ ...ndl, license: "CC-BY-4.0" }).success).toBe(true);
  });
  it("ほかの出典には要らない", () => {
    expect(SCHEMAS.source.safeParse({ ...ndl, url: "https://musicbrainz.org/release/x" }).success).toBe(true);
  });
});
