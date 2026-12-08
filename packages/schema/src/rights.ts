// 権利と非公開の本文の検査（docs/PLAN.md §6.4、docs/COPYRIGHT-POLICY.md、#107）
// validate（CI）では、歌詞らしい長文・長いかぎかっこ・チャート表を見る。非公開の本文との一致は、
// 非公開領域のある環境（vm-lab）の `aya validate` だけが見る

/** かぎかっこの中の文の上限（COPYRIGHT-POLICY §3 の引用の 100 字） */
export const BRACKET_QUOTE_MAX = 100;
/** 短い行がこの数だけ続いたら、歌詞らしいとみなす */
export const VERSE_RUN = 6;
const VERSE_LINE_MAX = 25;
/** 順位で始まる表の行がこの数以上あれば、チャート表の転載とみなす */
export const CHART_ROWS = 10;
/** 非公開の本文と、空白を除いてこの字数以上が一致したら混入とみなす */
export const PRIVATE_OVERLAP = 40;

export interface TextUnit {
  /** 項目のパス（body は「body」） */
  path: string;
  text: string;
}

/** 検査の対象にする文字列（ID・参照・URL・引用の本文を除く） */
export function textUnits(data: Record<string, unknown>): TextUnit[] {
  const out: TextUnit[] = [];
  const walk = (v: unknown, path: string, key: string) => {
    if (typeof v === "string") {
      if (["id", "ref", "type", "excerpt", "wayback"].includes(key) || /^https?:\/\//.test(v)) return;
      out.push({ path, text: v });
    } else if (Array.isArray(v)) {
      v.forEach((x, i) => walk(x, `${path}[${i}]`, key));
    } else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k, k);
    }
  };
  walk(data, "", "");
  return out;
}

/** 長いかぎかっこ（「」『』）の中身の字数 */
export function longBracketQuotes(text: string, max = BRACKET_QUOTE_MAX): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/「([^「」]*)」|『([^『』]*)』/g)) {
    const n = [...(m[1] ?? m[2] ?? "")].length;
    if (n > max) out.push(n);
  }
  return out;
}

/** 短い行が続く箇所（歌詞らしい）の、始まりの行の番号（1 から） */
export function verseLikeRuns(text: string): number[] {
  const out: number[] = [];
  let run = 0;
  text.split("\n").forEach((line, i) => {
    const t = line.trim();
    const short = t !== "" && [...t].length <= VERSE_LINE_MAX && !/^([-*+>|#]|\d+[.)．])/.test(t) && !/[。:：]$/.test(t);
    run = short ? run + 1 : 0;
    if (run === VERSE_RUN) out.push(i + 2 - VERSE_RUN);
  });
  return out;
}

/** 順位（数字）で始まる表の行の数 */
export function chartTableRows(text: string): number {
  return text.split("\n").filter((l) => /^\|\s*\d{1,3}\s*(位)?\s*\|/.test(l.trim())).length;
}

const norm = (s: string) => s.replace(/\s+/g, "");

/** 非公開の本文の、長さ n の部分文字列の集合 */
export function shingles(privateText: string, n = PRIVATE_OVERLAP): Set<string> {
  const t = norm(privateText);
  const set = new Set<string>();
  for (let i = 0; i + n <= t.length; i++) set.add(t.slice(i, i + n));
  return set;
}

/** 公開する文字列のうち、非公開の本文と n 字以上一致する最初の箇所 */
export function privateOverlap(units: TextUnit[], set: Set<string>, n = PRIVATE_OVERLAP): { path: string; match: string } | undefined {
  for (const u of units) {
    for (const para of u.text.split(/\n\s*\n/)) {
      const t = norm(para);
      for (let i = 0; i + n <= t.length; i++) {
        if (set.has(t.slice(i, i + n))) return { path: u.path, match: t.slice(i, i + n) };
      }
    }
  }
  return undefined;
}
