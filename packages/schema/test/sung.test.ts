import { describe, expect, it } from "vitest";
import { matsuuraSongUses, worksSungByMatsuura, type EntityFile } from "../src/index.ts";

const e = (data: Record<string, unknown>): EntityFile => ({ file: `data/${String(data.id)}.md`, data }) as EntityFile;

describe("松浦が歌った楽曲（D-077）", () => {
  const base = [
    e({ id: "people/matsuura-aya", type: "person" }),
    e({ id: "groups/gam", type: "group", members: [{ person: "people/matsuura-aya" }] }),
    e({ id: "groups/w", type: "group", members: [{ person: "people/tsuji-nozomi" }] }),
  ];

  it("名義に松浦かそのグループがいる音源の楽曲を数え、ほかの歌手の音源は数えない", () => {
    const set = worksSungByMatsuura([
      ...base,
      e({ id: "recordings/a", type: "recording", work: "works/a", artist_credit: { parts: [{ ref: "groups/gam" }] } }),
      e({ id: "recordings/b", type: "recording", work: "works/b", artist_credit: { parts: [{ ref: "groups/w" }] } }),
    ]);
    expect([...set].sort()).toEqual(["works/a"]);
  });

  it("曲順は歌唱メンバーで決める。歌唱メンバーのない項目は、松浦だけの公演のときだけ数える", () => {
    const set = worksSungByMatsuura([
      ...base,
      e({
        id: "performances/joint",
        type: "performance",
        performers: ["people/matsuura-aya", "groups/w"],
        setlist: [
          { order: 1, work: "works/sung", performers: ["groups/w", "people/matsuura-aya"] },
          { order: 2, work: "works/other", performers: ["groups/w"] },
          { order: 3, work: "works/unknown" },
        ],
      }),
      e({ id: "performances/solo", type: "performance", performers: ["people/matsuura-aya"], setlist: [{ order: 1, work: "works/solo" }] }),
    ]);
    expect([...set].sort()).toEqual(["works/solo", "works/sung"]);
  });

  it("歌った記録を、公演の曲順・音源・盤のトラックごとに日付付きで並べる（song_stats 用）", () => {
    const uses = matsuuraSongUses([
      ...base,
      e({ id: "recordings/a", type: "recording", work: "works/a", artist_credit: { parts: [{ ref: "people/matsuura-aya" }] } }),
      e({ id: "recordings/b", type: "recording", work: "works/b", artist_credit: { parts: [{ ref: "groups/w" }] } }),
      e({ id: "release-groups/va", type: "release-group", artist_credit: { parts: [{ ref: "groups/w" }] } }),
      e({
        id: "releases/va",
        type: "release",
        release_group: "release-groups/va",
        release_date: "2003-01-01",
        tracks: [
          { disc: 2, no: 1, recording: "recordings/a" },
          { no: 2, recording: "recordings/b" },
          { no: 3, work: "works/c" },
        ],
      }),
      e({ id: "performances/solo", type: "performance", date: "2002-05-01", setlist: [{ order: 4, recording: "recordings/a" }] }),
    ]);
    expect(uses).toEqual([
      { work: "works/a", via: "recording", ref: "recordings/a", path: null, date: null },
      { work: "works/a", via: "release", ref: "releases/va", path: "tracks[2-1]", date: "2003-01-01" },
      { work: "works/a", via: "performance", ref: "performances/solo", path: "setlist[4]", date: "2002-05-01" },
    ]);
  });
});
