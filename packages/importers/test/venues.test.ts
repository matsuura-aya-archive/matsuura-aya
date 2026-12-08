import { describe, expect, it } from "vitest";
import { nameVariants, parseVenues } from "../src/venues.ts";

describe("会場の Wikidata", () => {
  it("全角英数字と空白の揺れを足す", () => {
    expect(nameVariants("ＮＨＫホール")).toContain("NHKホール");
    expect(nameVariants("国立代々木競技場 第一体育館")).toContain("国立代々木競技場第一体育館");
  });

  it("名前ごとに項目をまとめ、収容人数は値が 1 つのときだけ使う", () => {
    const b = (name: string, q: string, extra: Record<string, string> = {}) => ({
      name: { value: name },
      item: { value: `http://www.wikidata.org/entity/${q}` },
      itemLabel: { value: name },
      ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, { value: v }])),
    });
    const m = parseVenues([
      b("A", "Q1", { coord: "Point(139.5 35.5)", cap: "3000", prefLabel: "東京都" }),
      b("A", "Q1", { cap: "3000" }),
      b("B", "Q2", { cap: "100" }),
      b("B", "Q2", { cap: "200" }),
    ]);
    expect(m.get("A")!.get("Q1")).toMatchObject({ coordinates: { lat: 35.5, lon: 139.5 }, capacity: 3000, prefecture: "東京都" });
    expect(m.get("B")!.get("Q2")!.capacity).toBeNull();
  });
});
