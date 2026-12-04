// Wikidata の SPARQL（https://query.wikidata.org/）。データは CC0
import { fromWikidata } from "./dates.ts";
import { fetchJson, type FetchOptions } from "./http.ts";

export const SPARQL = "https://query.wikidata.org/sparql";
export const MATSUURA_QID = "Q181844";

export interface WdWork {
  qid: string;
  label: string | null;
  /** 種類（instance of）のラベル */
  kinds: string[];
  date: string | null;
  mbReleaseGroup: string | null;
}

type Binding = Record<string, { value: string } | undefined>;

/** 演者（P175）が指定した人物である項目 */
export function performerQuery(qid: string): string {
  return `SELECT ?item ?itemLabel ?rg (SAMPLE(?time) AS ?t) (SAMPLE(?prec) AS ?p) (GROUP_CONCAT(DISTINCT ?kindLabel; separator="|") AS ?kinds) WHERE {
  ?item wdt:P175 wd:${qid} .
  OPTIONAL { ?item wdt:P436 ?rg }
  OPTIONAL { ?item p:P577/psv:P577 [ wikibase:timeValue ?time; wikibase:timePrecision ?prec ] }
  OPTIONAL { ?item wdt:P31 ?kind . ?kind rdfs:label ?kindLabel . FILTER(LANG(?kindLabel) = "ja") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "ja,en". }
} GROUP BY ?item ?itemLabel ?rg`;
}

export function parseWorks(bindings: Binding[]): WdWork[] {
  return bindings.map((b) => {
    const qid = b.item!.value.replace(/^.*\/entity\//, "");
    const label = b.itemLabel?.value;
    return {
      qid,
      // ラベルがなければ Q 番号が返る
      label: label && label !== qid ? label : null,
      kinds: b.kinds?.value ? b.kinds.value.split("|").filter(Boolean).sort() : [],
      date: fromWikidata(b.t?.value, b.p?.value),
      mbReleaseGroup: b.rg?.value ?? null,
    };
  });
}

export async function performerWorks(qid: string, options: FetchOptions = {}): Promise<WdWork[]> {
  const url = `${SPARQL}?format=json&query=${encodeURIComponent(performerQuery(qid))}`;
  const res = await fetchJson<{ results: { bindings: Binding[] } }>(url, {
    minIntervalMs: 1000,
    ...options,
    headers: { Accept: "application/sparql-results+json" },
  });
  return parseWorks(res.results.bindings);
}

export const wdUrl = (qid: string) => `https://www.wikidata.org/wiki/${qid}`;
