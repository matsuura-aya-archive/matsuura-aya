// 会場の所在地・緯度経度・収容人数を Wikidata から取る（D-002、D-074）。データは CC0
// 会場の名前（name.ja と aliases）が、日本（P17 = Q17）の項目のラベルか別名とちょうど同じで、
// その項目が 1 つに決まるときだけ使う。決まらないものは報告だけにして書かない
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { loadDataset, parseEntityText } from "@aya/schema";
import { fetchJson, type FetchOptions } from "./http.ts";
import { SPARQL, wdUrl } from "./wikidata.ts";
import { entityToMarkdown, writeEntity } from "./write.ts";

type Binding = Record<string, { value: string } | undefined>;

export interface WdVenue {
  qid: string;
  label: string | null;
  coordinates: { lat: number; lon: number } | null;
  /** 値が 1 つだけのときの収容人数。複数（ホールごとなど）なら null */
  capacity: number | null;
  address: string | null;
  prefecture: string | null;
}

/** 名前の表記の揺れ（全角英数字、空白）を足した候補 */
export function nameVariants(name: string): string[] {
  const half = name.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
  const out = new Set([name, half, half.replace(/\s+/g, ""), name.replace(/\s+/g, "")]);
  return [...out].filter(Boolean);
}

const lit = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"@ja`;

export function venueQuery(names: string[]): string {
  return `SELECT ?name ?item ?itemLabel ?coord ?cap ?addr ?prefLabel WHERE {
  VALUES ?name { ${names.map(lit).join(" ")} }
  { ?item rdfs:label ?name } UNION { ?item skos:altLabel ?name }
  ?item wdt:P17 wd:Q17 .
  OPTIONAL { ?item wdt:P625 ?coord }
  OPTIONAL { ?item wdt:P1083 ?cap }
  OPTIONAL { ?item wdt:P6375 ?addr . FILTER(LANG(?addr) = "ja") }
  OPTIONAL { ?item wdt:P131+ ?pref . ?pref wdt:P31 wd:Q50337 . ?pref rdfs:label ?prefLabel . FILTER(LANG(?prefLabel) = "ja") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "ja". }
}`;
}

/** SPARQL の結果を、名前ごとの項目にまとめる */
export function parseVenues(bindings: Binding[]): Map<string, Map<string, WdVenue>> {
  const byName = new Map<string, Map<string, WdVenue>>();
  const caps = new Map<string, Set<number>>();
  for (const b of bindings) {
    const name = b.name!.value;
    const qid = b.item!.value.replace(/^.*\/entity\//, "");
    if (!byName.has(name)) byName.set(name, new Map());
    const m = byName.get(name)!;
    const v = m.get(qid) ?? { qid, label: b.itemLabel?.value ?? null, coordinates: null, capacity: null, address: null, prefecture: null };
    const point = b.coord?.value.match(/^Point\(([-\d.]+) ([-\d.]+)\)$/);
    if (point && !v.coordinates) v.coordinates = { lat: Number(point[2]), lon: Number(point[1]) };
    if (b.cap?.value) {
      if (!caps.has(qid)) caps.set(qid, new Set());
      caps.get(qid)!.add(Number(b.cap.value));
    }
    if (b.addr?.value && !v.address) v.address = b.addr.value;
    if (b.prefLabel?.value && !v.prefecture) v.prefecture = b.prefLabel.value;
    m.set(qid, v);
  }
  for (const m of byName.values()) {
    for (const v of m.values()) {
      const c = caps.get(v.qid);
      v.capacity = c && c.size === 1 ? [...c][0]! : null;
    }
  }
  return byName;
}

export async function queryVenues(names: string[], options: FetchOptions = {}): Promise<Map<string, Map<string, WdVenue>>> {
  const url = `${SPARQL}?format=json&query=${encodeURIComponent(venueQuery(names))}`;
  const res = await fetchJson<{ results: { bindings: Binding[] } }>(url, {
    minIntervalMs: 1000,
    ...options,
    headers: { Accept: "application/sparql-results+json" },
  });
  return parseVenues(res.results.bindings);
}

export interface VenueResult {
  id: string;
  name: string;
  status: "matched" | "ambiguous" | "none" | "skipped";
  qids: string[];
  venue?: WdVenue;
}

/**
 * data/venues の各会場を Wikidata と照らす。write のときは、決まった会場に
 * external_ids.wikidata・coordinates・capacity・address と、空なら prefecture を書き、出典（sources/wikidata-q…）を作る
 */
export async function venuesWikidata(root: string, opts: { write: boolean; today: string; refresh?: boolean }): Promise<VenueResult[]> {
  const { entities } = loadDataset(root);
  const venues = entities.filter((e) => e.data.type === "venue");
  const results: VenueResult[] = [];
  const pending: { id: string; name: string; variants: string[] }[] = [];
  for (const v of venues) {
    const ext = v.data.external_ids as { wikidata?: string | null } | undefined;
    const name = String((v.data.name as { ja?: string } | undefined)?.ja ?? "");
    if (ext?.wikidata) {
      results.push({ id: String(v.data.id), name, status: "skipped", qids: [ext.wikidata] });
      continue;
    }
    const names = [name, ...((v.data.aliases as string[] | undefined) ?? [])].filter(Boolean);
    pending.push({ id: String(v.data.id), name, variants: [...new Set(names.flatMap(nameVariants))] });
  }
  const found = new Map<string, Map<string, WdVenue>>();
  for (let i = 0; i < pending.length; i += 15) {
    const batch = pending.slice(i, i + 15);
    const res = await queryVenues(batch.flatMap((p) => p.variants), { refresh: opts.refresh });
    for (const [k, m] of res) found.set(k, m);
  }
  for (const p of pending) {
    const hits = new Map<string, WdVenue>();
    for (const n of p.variants) for (const [q, v] of found.get(n) ?? []) hits.set(q, v);
    const qids = [...hits.keys()].sort();
    if (qids.length === 1) results.push({ id: p.id, name: p.name, status: "matched", qids, venue: hits.get(qids[0]!)! });
    else results.push({ id: p.id, name: p.name, status: qids.length === 0 ? "none" : "ambiguous", qids });
  }
  if (opts.write) for (const r of results) if (r.status === "matched") writeVenue(root, r, opts.today);
  return results.sort((a, b) => a.id.localeCompare(b.id));
}

function writeVenue(root: string, r: VenueResult, today: string): void {
  const v = r.venue!;
  const srcId = `sources/wikidata-${v.qid.toLowerCase()}`;
  if (!existsSync(join(root, "data", `${srcId}.md`))) {
    writeEntity(root, srcId, {
      id: srcId,
      type: "source",
      title: `Wikidata: ${v.label ?? r.name}（${v.qid}）`,
      kind: "import",
      reliability: "B",
      url: wdUrl(v.qid),
      wayback: null,
      private_copy: false,
      publisher: "Wikidata",
      published: null,
      accessed: today,
      locator: null,
      updated: today,
    });
  }
  const file = join(root, "data", `${r.id}.md`);
  const parsed = parseEntityText(readFileSync(file, "utf8"));
  if ("error" in parsed) throw new Error(`${r.id}: ${parsed.error}`);
  const d = parsed.data;
  const supports: string[] = ["external_ids.wikidata"];
  d.external_ids = { ...((d.external_ids as Record<string, unknown> | undefined) ?? {}), wikidata: v.qid };
  if (v.coordinates) (d.coordinates = v.coordinates), supports.push("coordinates");
  if (v.capacity !== null) (d.capacity = v.capacity), supports.push("capacity");
  if (v.address) (d.address = v.address), supports.push("address");
  if (!d.prefecture && v.prefecture) (d.prefecture = v.prefecture), supports.push("prefecture");
  const sources = ((d.sources as { ref: string; supports: string[] }[] | undefined) ?? []).filter((s) => s.ref !== srcId);
  sources.push({ ref: srcId, supports });
  // sources と updated は末尾に置く（手で書いたファイルと同じ並び）
  const { sources: _s, updated: _u, body, ...rest } = d;
  writeFileSync(file, entityToMarkdown({ ...rest, sources, updated: today, body }));
}
