// Wikipedia の記事の作品一覧（信頼度 C）。品番がないので、漏れを探す用途にだけ使う
// 本文は CC BY-SA なので、題名と日付（事実）だけを取り、文章は写さない
import { fetchJson, type FetchOptions } from "./http.ts";

export const WP_API = "https://ja.wikipedia.org/w/api.php";

export interface WpItem {
  section: string;
  title: string;
  date: string | null;
  /** 表の「曲名」の列（参加作品） */
  songs?: string;
}

/** ウィキ記法を表示の文字列にする（リンク、参照、テンプレート、強調） */
export function stripMarkup(s: string): string {
  return s
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const DATE_RE = /(\d{4})年(\d{1,2})月(\d{1,2})日/;
function isoDate(s: string): string | null {
  const m = DATE_RE.exec(s);
  return m ? `${m[1]}-${m[2]!.padStart(2, "0")}-${m[3]!.padStart(2, "0")}` : null;
}

/**
 * 指定した節（見出しの文字列）の箇条書きと表から、題名と日付を取る。
 * 箇条書きは「題名（YYYY年M月D日）」、表は「発売日 | 曲名 | 収録された作品 | …」の形
 */
export function parseWorksList(wikitext: string, sections: string[]): WpItem[] {
  const out: WpItem[] = [];
  let current: string | null = null;
  let table: string[][] | null = null;
  let cellsOfRow: string[] = [];
  const flushRow = () => {
    if (table && cellsOfRow.length > 0) table.push(cellsOfRow);
    cellsOfRow = [];
  };
  for (const line of wikitext.split("\n")) {
    const h = /^(={2,})\s*(.+?)\s*\1\s*$/.exec(line);
    if (h) {
      current = sections.includes(h[2]!) ? h[2]! : null;
      continue;
    }
    if (!current) continue;
    if (line.startsWith("{|")) {
      table = [];
      continue;
    }
    if (table) {
      if (line.startsWith("|}")) {
        flushRow();
        for (const row of table) {
          // 発売日 | 曲名 | 収録された作品
          const date = row[0] ? isoDate(row[0]) : null;
          if (date && row[2]) out.push({ section: current, title: stripMarkup(row[2]), date, songs: row[1] ? stripMarkup(row[1]) : undefined });
        }
        table = null;
      } else if (line.startsWith("|-")) flushRow();
      else if (line.startsWith("|") && !line.startsWith("|+")) {
        // 「style=… | 値」の書式を除く
        const cell = line.slice(1).replace(/^[^|[\]]*\|(?!\|)/, "");
        cellsOfRow.push(cell);
      }
      continue;
    }
    const li = /^[#*]+(?![#*:])\s*(.+)$/.exec(line);
    if (!li || /^[#*]{2,}/.test(line) || /^#\*/.test(line)) continue;
    const text = stripMarkup(li[1]!);
    const m = /^(.*?)\s*（(\d{4}年\d{1,2}月\d{1,2}日)）/.exec(text);
    out.push(m ? { section: current, title: m[1]!.trim(), date: isoDate(m[2]!) } : { section: current, title: text, date: null });
  }
  return out;
}

export async function fetchWikitext(page: string, options: FetchOptions = {}): Promise<{ wikitext: string; revid: number }> {
  const url = `${WP_API}?action=parse&page=${encodeURIComponent(page)}&prop=wikitext|revid&format=json&formatversion=2`;
  const res = await fetchJson<{ parse: { wikitext: string; revid: number } }>(url, { minIntervalMs: 1000, ...options });
  return res.parse;
}

export const wpUrl = (page: string, revid?: number) =>
  revid ? `https://ja.wikipedia.org/w/index.php?title=${encodeURIComponent(page)}&oldid=${revid}` : `https://ja.wikipedia.org/wiki/${encodeURIComponent(page)}`;
