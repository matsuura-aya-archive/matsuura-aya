import { describe, expect, it } from "vitest";
import { parseEntityText, validateDataset, type EntityFile } from "@aya/schema";
import {
  applyTrackUpdate,
  artistCredit,
  Existing,
  dropLongVowels,
  latinOf,
  romajiFromSortName,
  romajiOfArtist,
  entityToMarkdown,
  freeId,
  mss,
  mssFromMs,
  planRelease,
  releaseFormat,
  slugFromLatin,
  splitVersion,
  type MbReleaseDetail,
  type UfwDetail,
} from "../src/index.ts";

describe("名前と値の変換", () => {
  it("ヘボン式の語だけ長音を省き、英語の語は残す", () => {
    expect(dropLongVowels("Sougen no Hito")).toBe("Sogen no Hito");
    expect(dropLongVowels("Your Song ~Seishun Sensei~")).toBe("Your Song ~Seishun Sensei~");
    expect(slugFromLatin("Onna no Yuujou Mondai")).toBe("onna-no-yujo-mondai");
    expect(slugFromLatin("Ren'ai")).toBe("renai");
    expect(slugFromLatin("♡")).toBeNull();
  });
  it("ラテン文字の題名と、人物の並び名からのローマ字", () => {
    expect(latinOf("THE LAST NIGHT")).toBe("THE LAST NIGHT");
    expect(latinOf("ＴＨＥ")).toBe("THE");
    expect(latinOf("草原の人")).toBeNull();
    expect(romajiFromSortName("Watanabe, Cher")).toBe("Watanabe Cher");
    expect(romajiFromSortName("Kouno, Shin")).toBe("Kono Shin");
    expect(romajiFromSortName("Kubota, Yōji")).toBe("Kubota Yoji");
    expect(romajiOfArtist("Jesse Harris", "Harris, Jesse")).toBe("Jesse Harris");
    expect(slugFromLatin("Click you Link me")).toBe("click-you-link-me");
    expect(slugFromLatin("Suna wo Kamu You ni... Namida")).toBe("suna-wo-kamu-yo-ni-namida");
    expect(slugFromLatin("Aya Matsuura 10TH ANNIVERSARY BEST")).toBe("aya-matsuura-10th-anniversary-best");
  });
  it("〜Instrumental〜 の形も版として切り、〜副題〜は切らない", () => {
    expect(splitVersion("風信子〜Instrumental〜")).toEqual({ base: "風信子", version: "instrumental", label: "Instrumental" });
    expect(splitVersion("YOUR SONG 〜青春宣誓〜").version).toBe("original");
  });
  it("長さを m:ss にする", () => {
    expect(mss("04:38")).toBe("4:38");
    expect(mssFromMs(281360)).toBe("4:41");
    expect(mssFromMs(null)).toBeNull();
  });
  it("版の括弧は Instrumental か、楽曲の題名と照らせるときだけ切る", () => {
    expect(splitVersion("曲(Instrumental)")).toEqual({ base: "曲", version: "instrumental", label: "Instrumental" });
    expect(splitVersion("風信子 (ヒヤシンス)")).toEqual({ base: "風信子 (ヒヤシンス)", version: "original", label: null });
    expect(splitVersion("曲 (Matsuura Version)", "曲")).toEqual({ base: "曲", version: "other", label: "Matsuura Version" });
  });
  it("ディスクの組み合わせから形態を決める", () => {
    const d = (media: string) => ({ media, catalog: "", groups: [] });
    expect(releaseFormat([d("CD")])).toBe("cd");
    expect(releaseFormat([d("CD"), d("DVD")])).toBe("cd+dvd");
    expect(releaseFormat([d("ANALOG"), d("ANALOG")])).toBe("vinyl");
  });
});

const file = (id: string, data: Record<string, unknown>): EntityFile => ({ file: `data/${id}.md`, data: { id, ...data } });
const existingData = [
  file("people/matsuura-aya", { type: "person", name: { ja: "松浦亜弥" }, sources: [{ ref: "sources/x", supports: ["name"] }], updated: "2026-12-04" }),
  file("people/tsunku", { type: "person", name: { ja: "つんく" }, sources: [{ ref: "sources/x", supports: ["name"] }], updated: "2026-12-04" }),
  file("organizations/zetima", { type: "organization", name: { ja: "zetima" }, kind: "label", sources: [{ ref: "sources/x", supports: ["name", "kind"] }], updated: "2026-12-04" }),
  file("works/kyoku-a", {
    type: "work",
    name: { ja: "曲A〜" },
    aliases: ["曲A～"],
    sources: [{ ref: "sources/x", supports: ["name"] }],
    updated: "2026-12-04",
  }),
  file("sources/x", { type: "source", title: "x", kind: "web", reliability: "A", url: "https://example.com/", updated: "2026-12-04" }),
];

const credits = [
  { label: "作詞", value: "つんく" },
  { label: "作曲", value: "つんく" },
  { label: "編曲", value: "編曲者" },
  { label: "歌", value: "松浦亜弥" },
];
const ufw: UfwDetail = {
  url: "https://up-front-works.jp/release/1/",
  title: "曲A〜",
  artist: "松浦亜弥",
  category: "CDシングル",
  date: "2001-06-13",
  label: "zetima",
  priceExTax: 971,
  headCatalogs: ["EPCE-5105"],
  editions: [
    {
      name: null,
      priceExTax: null,
      discs: [
        {
          media: "CD",
          catalog: "EPCE-5105",
          groups: [
            {
              heading: "収録内容",
              tracks: [
                { no: 1, title: "曲A〜", duration: "04:38", credits },
                { no: 2, title: "夕暮れ", duration: "04:47", credits },
                { no: 3, title: "曲A〜(Instrumental)", duration: "04:34", credits },
              ],
            },
          ],
        },
      ],
    },
  ],
};
const arranger = { role: "arranger", mbid: "00000000-0000-0000-0000-000000000009", name: "編曲者", sortName: "Henkyoku, Sha", type: "Person" };
const mbTrack = (position: number, title: string, lengthMs: number, rec: string, work: string) => ({
  position,
  title,
  lengthMs,
  recording: rec,
  works: [{ mbid: work, title }],
  artists: [arranger],
});
const mbRelease: MbReleaseDetail = {
  mbid: "00000000-0000-0000-0000-000000000002",
  title: "曲A～",
  barcode: "4942463510527",
  status: "Official",
  media: [
    {
      position: 1,
      format: "CD",
      tracks: [mbTrack(1, "曲A〜", 281360, "00000000-0000-0000-0000-000000000004", "00000000-0000-0000-0000-000000000007"), mbTrack(2, "夕暮れ", 287000, "00000000-0000-0000-0000-000000000005", "00000000-0000-0000-0000-000000000008"), { ...mbTrack(3, "曲A〜 (instrumental)", 274000, "00000000-0000-0000-0000-000000000006", "00000000-0000-0000-0000-000000000007"), works: [{ mbid: "00000000-0000-0000-0000-000000000007", title: "曲A〜" }] }],
    },
  ],
};
const latin: MbReleaseDetail = {
  ...mbRelease,
  mbid: "00000000-0000-0000-0000-000000000003",
  title: "Kyoku A",
  status: "Pseudo-Release",
  media: [{ position: 1, format: "CD", tracks: [mbTrack(1, "Kyoku A", 0, "", ""), mbTrack(2, "Yuugure", 0, "", ""), mbTrack(3, "Kyoku A (Instrumental)", 0, "", "")] }],
};

describe("公式の 1 件からの取り込み", () => {
  const plan = planRelease({
    ufw,
    mbGroup: { mbid: "00000000-0000-0000-0000-000000000001", title: "曲A～", primaryType: "Single", secondaryTypes: [], firstReleaseDate: "2001-06-13", disambiguation: null },
    mbReleases: new Map([["EPCE-5105", mbRelease]]),
    mbLatin: latin,
    existing: new Existing(existingData),
    today: "2026-12-04",
  });
  const byId = Object.fromEntries(plan.create.map((c) => [c.id, c.data]));

  it("既存の楽曲を名前で見つけて参照し、ないものだけ作る", () => {
    expect(plan.reuse.map((r) => r.id)).toEqual(["works/kyoku-a"]);
    expect(Object.keys(byId).sort()).toEqual([
      "people/henkyoku-sha",
      "recordings/kyoku-a",
      "recordings/kyoku-a-instrumental",
      "recordings/yugure",
      "release-groups/kyoku-a",
      "releases/epce-5105",
      "sources/musicbrainz-release-epce-5105",
      "sources/up-front-works-epce-5105",
      "works/yugure",
    ]);
    expect(byId["works/yugure"]).toMatchObject({ name: { ja: "夕暮れ", romaji: "Yugure" }, credits: [{ role: "lyricist", ref: "people/tsunku" }, { role: "composer", ref: "people/tsunku" }] });
  });

  it("盤は公式の値と MusicBrainz の JAN、トラックは音源だけを指す（D-018）", () => {
    expect(byId["releases/epce-5105"]).toMatchObject({
      format: "cd",
      catalog_number: "EPCE-5105",
      jan: "4942463510527",
      price: { yen: 971, tax: "excluded" },
      label: "organizations/zetima",
      tracks: [
        { no: 1, recording: "recordings/kyoku-a" },
        { no: 2, recording: "recordings/yugure" },
        { no: 3, recording: "recordings/kyoku-a-instrumental" },
      ],
    });
  });

  it("長さが食い違えば公式を採り、両方を残す。未登録の人物は MusicBrainz から作って結ぶ（D-028）", () => {
    const rec = byId["recordings/kyoku-a"]!;
    expect(rec).toMatchObject({ duration: "4:38", version: "original", credits: [{ role: "arranger", ref: "people/henkyoku-sha", as: "編曲者" }] });
    expect(byId["people/henkyoku-sha"]).toMatchObject({ name: { ja: "編曲者", romaji: "Henkyoku Sha" }, external_ids: { musicbrainz: arranger.mbid } });
    expect(rec.conflicts).toEqual([
      {
        field: "duration",
        values: [
          { value: "4:38", sources: ["sources/up-front-works-epce-5105"] },
          { value: "4:41", sources: ["sources/musicbrainz-release-epce-5105"] },
        ],
        adopted: "4:38",
        reason: "公式（信頼度 A）の表記を採る",
      },
    ]);
    expect(byId["recordings/kyoku-a-instrumental"]).toMatchObject({ version: "instrumental", version_label: "Instrumental", work: "works/kyoku-a" });
    expect(byId["recordings/kyoku-a-instrumental"]).not.toHaveProperty("conflicts");
  });

  it("書いたファイルは読み直せて、既存のデータと合わせて検査に通る", () => {
    const files = plan.create.map((c) => {
      const parsed = parseEntityText(entityToMarkdown(c.data));
      if (!("data" in parsed)) throw new Error(parsed.error);
      expect(parsed.data).toEqual(JSON.parse(JSON.stringify(c.data)));
      return { file: `data/${c.id}.md`, data: parsed.data };
    });
    const errors = validateDataset([...existingData, ...files]).issues.filter((i) => i.level === "error");
    expect(errors).toEqual([]);
  });
});

describe("別の録音と、ローマ字のない作品", () => {
  it("同じ曲の MusicBrainz の別の音源は「曲＋作品」の ID で other にし、ローマ字がなければ品番を ID にする（D-026・D-027）", () => {
    const existing = new Existing([
      ...existingData,
      file("recordings/kyoku-a", {
        type: "recording",
        name: { ja: "曲A〜" },
        external_ids: { musicbrainz: "00000000-0000-0000-0000-0000000000aa" },
        work: "works/kyoku-a",
        version: "original",
        artist_credit: { text: "松浦亜弥", parts: [{ ref: "people/matsuura-aya", as: "松浦亜弥" }] },
        sources: [{ ref: "sources/x", supports: ["name", "work", "version", "artist_credit"] }],
        updated: "2026-12-04",
      }),
    ]);
    const album: UfwDetail = {
      ...ufw,
      title: "アルバム",
      category: "CDアルバム",
      headCatalogs: [],
      editions: [{ name: null, priceExTax: null, discs: [{ media: "CD", catalog: "EPCE-5440", groups: [{ heading: "収録内容", tracks: [{ no: 1, title: "曲A〜", duration: "03:00", credits }, { no: 2, title: "新しい曲", duration: "03:00", credits }] }] }] }],
    };
    const mb: MbReleaseDetail = { ...mbRelease, media: [{ position: 1, format: "CD", tracks: [mbTrack(1, "曲A〜", 180000, "00000000-0000-0000-0000-0000000000bb", "00000000-0000-0000-0000-000000000007")] }] };
    const plan = planRelease({ ufw: album, mbGroup: null, mbReleases: new Map([["EPCE-5440", mb]]), mbLatin: null, existing, today: "2026-12-04" });
    const byId = Object.fromEntries(plan.create.map((c) => [c.id, c.data]));
    expect(byId["release-groups/epce-5440"]).toMatchObject({ name: { ja: "アルバム", romaji: null }, kind: "album" });
    expect(byId["recordings/kyoku-a-epce-5440"]).toMatchObject({ version: "other", version_label: null, work: "works/kyoku-a" });
    const srcs = byId["recordings/kyoku-a-epce-5440"]!.sources as { ref: string; supports: string[] }[];
    expect(srcs.find((x) => x.ref.startsWith("sources/musicbrainz"))!.supports).toContain("version");
    expect(srcs.find((x) => x.ref.startsWith("sources/up-front"))!.supports).not.toContain("version");
    expect(byId["works/epce-5440-2"]).toMatchObject({ name: { ja: "新しい曲" } });
  });
});

describe("他の歌手の盤（--works）", () => {
  const other = [
    { label: "作詞", value: "つんく" },
    { label: "歌", value: "ほかの歌手" },
  ];
  const single: UfwDetail = {
    ...ufw,
    title: "他の曲",
    artist: "ほかの歌手",
    headCatalogs: [],
    editions: [{ name: null, priceExTax: null, discs: [{ media: "CD", catalog: "EPCE-9999", groups: [{ heading: "収録内容", tracks: [{ no: 1, title: "他の曲", duration: "03:00", credits: other }, { no: 2, title: "カップリング", duration: "03:00", credits: other }] }] }] }],
  };
  const run = (extraWorks?: string[]) =>
    planRelease({ ufw: single, mbGroup: null, mbReleases: new Map(), mbLatin: null, existing: new Existing(existingData), today: "2026-12-09", extraWorks });

  it("松浦が歌っていない曲は、既定では曲名だけにする", () => {
    const rel = run().create.find((c) => c.id.startsWith("releases/"))!.data;
    expect(rel.tracks).toEqual([{ no: 1, title: "他の曲" }, { no: 2, title: "カップリング" }]);
  });

  it("--works に挙げた曲だけ、楽曲と音源まで作る", () => {
    const plan = run(["他の曲"]);
    const rel = plan.create.find((c) => c.id.startsWith("releases/"))!.data;
    const tracks = rel.tracks as { no: number; recording?: string; title?: string }[];
    expect(tracks[0]!.recording).toBeTruthy();
    expect(tracks[1]).toEqual({ no: 2, title: "カップリング" });
    expect(plan.create.some((c) => c.id.startsWith("works/") && (c.data.name as { ja: string }).ja === "他の曲")).toBe(true);
  });
});

describe("同名の別の実体と ID が重なるとき（STYLE §1）", () => {
  it("発売の年を付け、それも重なれば品番を付ける", () => {
    const ex = new Existing([...existingData, file("works/a", { type: "work", name: { ja: "A" } }), file("works/b", { type: "work", name: { ja: "B" } }), file("works/b-2003", { type: "work", name: { ja: "B2" } })]);
    expect(freeId(ex, "works/new", "2003-10-29", "pkcp-5030-1")).toBe("works/new");
    expect(freeId(ex, "works/a", "2003-10-29", "pkcp-5030-1")).toBe("works/a-2003");
    expect(freeId(ex, "works/b", "2003-10-29", "pkcp-5030-1")).toBe("works/b-pkcp-5030-1");
  });

  it("作品と楽曲の ID が松浦の別の作品・楽曲と重なっても止まらず、区別子を付けて作る", () => {
    const other = [
      { label: "作詞", value: "つんく" },
      { label: "歌", value: "ほかの歌手" },
    ];
    const single: UfwDetail = {
      ...ufw,
      title: "FIRST KISS",
      artist: "ほかの歌手",
      date: "2003-10-29",
      headCatalogs: [],
      editions: [{ name: null, priceExTax: null, discs: [{ media: "CD", catalog: "PKCP-5030", groups: [{ heading: "収録内容", tracks: [{ no: 1, title: "FIRST KISS", duration: "03:00", credits: other }] }] }] }],
    };
    const ex = new Existing([
      ...existingData,
      file("release-groups/first-kiss", { type: "release-group", name: { ja: "ファースト KISS" } }),
      file("works/first-kiss", { type: "work", name: { ja: "ファースト KISS" } }),
    ]);
    const plan = planRelease({ ufw: single, mbGroup: null, mbReleases: new Map(), mbLatin: null, existing: ex, today: "2026-12-09", extraWorks: ["FIRST KISS"] });
    const ids = plan.create.map((c) => c.id);
    expect(ids).toContain("release-groups/first-kiss-2003");
    expect(ids).toContain("works/first-kiss-2003");
    const rel = plan.create.find((c) => c.id.startsWith("releases/"))!.data;
    expect((rel.tracks as { recording?: string }[])[0]!.recording).toBe("recordings/first-kiss-2003");
    expect(plan.warnings.some((w) => w.includes("区別子"))).toBe(true);
  });
});

describe("章の番号のない映像のディスク", () => {
  it("ページの順に番号を振り、注意に出す", () => {
    const single: UfwDetail = {
      ...ufw,
      editions: [
        {
          name: null,
          priceExTax: null,
          discs: [
            { media: "CD", catalog: "EPCE-9998", groups: [{ heading: "収録内容", tracks: [{ no: 1, title: "曲A", duration: "03:00", credits: [] }] }] },
            { media: "DVD", catalog: "初回生産限定盤DVD", groups: [{ heading: "", tracks: [{ no: 0, title: "曲A（MV）", duration: null, credits: [] }, { no: 0, title: "メイキング", duration: null, credits: [] }] }] },
          ],
        },
      ],
    };
    const plan = planRelease({ ufw: single, mbGroup: null, mbReleases: new Map(), mbLatin: null, existing: new Existing(existingData), today: "2026-12-09" });
    const rel = plan.create.find((c) => c.id.startsWith("releases/"))!.data;
    expect(rel.chapters).toEqual([
      { disc: 2, no: 1, title: "曲A（MV）" },
      { disc: 2, no: 2, title: "メイキング" },
    ]);
    expect(plan.warnings.some((w) => w.includes("章の番号がない"))).toBe(true);
  });
});

describe("登録済みの盤のトラックの差し替え（--works）", () => {
  const text = "---\nid: releases/x\ntracks:\n  - { no: 1, title: 曲A }\n  - { no: 2, title: \"曲B, 2\", duration: \"3:00\" }\nupdated: 2026-12-01\n---\n";
  it("曲名だけのトラックを音源に差し替え、updated を直す", () => {
    const out = applyTrackUpdate(text, { disc: null, no: 2, recording: "recordings/b" }, "2026-12-09")!;
    expect(out).toContain('  - { no: 2, recording: recordings/b, duration: "3:00" }');
    expect(out).toContain("  - { no: 1, title: 曲A }");
    expect(out).toContain("updated: 2026-12-09");
  });
  it("当たる行がなければ null", () => {
    expect(applyTrackUpdate(text, { disc: 2, no: 1, recording: "recordings/a" }, "2026-12-09")).toBeNull();
  });
});

describe("名義の分割", () => {
  const existing = {
    findByName: (dir: string, name: string) => (dir === "people" && name === "藤本美貴" ? "people/fujimoto-miki" : null),
  };
  it("区切りで分け、登録済みの名前だけを結ぶ", () => {
    expect(artistCredit(existing, "松浦亜弥･藤本美貴")).toEqual({
      text: "松浦亜弥･藤本美貴",
      parts: [
        { ref: "people/matsuura-aya", as: "松浦亜弥", join: "･" },
        { ref: "people/fujimoto-miki", as: "藤本美貴" },
      ],
    });
    expect(artistCredit(existing, "松浦亜弥with稲葉貴子").parts).toEqual([
      { ref: "people/matsuura-aya", as: "松浦亜弥", join: "with" },
      { as: "稲葉貴子" },
    ]);
  });
  it("全体が登録済みの名前なら分けない。区切りの前後が空なら分けない", () => {
    expect(artistCredit(existing, "松浦亜弥").parts).toEqual([{ ref: "people/matsuura-aya", as: "松浦亜弥" }]);
    expect(artistCredit(existing, "/X").parts).toEqual([{ as: "/X" }]);
  });
});
