import { describe, expect, it } from "vitest";
import { parseEntityText, validateDataset, type EntityFile } from "@aya/schema";
import {
  Existing,
  dropLongVowels,
  entityToMarkdown,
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
const mbTrack = (position: number, title: string, lengthMs: number, rec: string, work: string) => ({ position, title, lengthMs, recording: rec, works: [{ mbid: work, title }] });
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

  it("長さが食い違えば公式を採り、両方を残す。人物が未登録なら ref を空にする", () => {
    const rec = byId["recordings/kyoku-a"]!;
    expect(rec).toMatchObject({ duration: "4:38", version: "original", credits: [{ role: "arranger", as: "編曲者" }] });
    expect((rec.credits as Record<string, unknown>[])[0]).not.toHaveProperty("ref");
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
