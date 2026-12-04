// 項目のパス（docs/adr/0002 の「パスの包含」「配列の指し方」）
//
// - パスは `release_date`、`name.ja`、`tracks[3].title`、`tracks[*].credits[lyricist]` のように書く
// - 配列の項目は、添字ではなく安定した鍵で指す（KEYED_ARRAYS）。曲順に曲を挿し込んでも、他の項目のパスがずれない
// - 鍵を持たない配列（aliases、performers など）は、配列全体で 1 つの項目とする
// - 出典のパスは、それ自身と、その下にある項目をすべて支える（`tracks` は `tracks[3].title` を支える）
// - `[*]` はすべての鍵に当てはまる

export type Token = { name: string } | { key: string };
export type Path = Token[];

type KeyFn = (item: Record<string, unknown>) => string | undefined;

const discNo: KeyFn = (item) => {
  if (typeof item.no !== "number") return undefined;
  const disc = typeof item.disc === "number" ? item.disc : 1;
  return disc === 1 ? String(item.no) : `${disc}.${item.no}`;
};
const field =
  (name: string): KeyFn =>
  (item) => {
    const value = item[name];
    return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
  };

/** 鍵で指す配列と、その鍵。フィールド名で決まり、種類によらない */
export const KEYED_ARRAYS: Record<string, KeyFn> = {
  tracks: discNo,
  chapters: discNo,
  setlist: field("order"),
  members: field("person"),
  credits: field("role"),
  chart: field("chart"),
  affiliations: field("organization"),
  relations: field("kind"),
  tie_ups: (item) => field("production")(item),
  schedule: field("as_of"),
};

export function parsePath(text: string): Path {
  const tokens: Path = [];
  let i = 0;
  const fail = () => {
    throw new Error(`パスの書き方が正しくない: ${text}`);
  };
  while (i < text.length) {
    const m = /^[a-z_][a-z0-9_]*/.exec(text.slice(i));
    if (!m) fail();
    tokens.push({ name: m![0] });
    i += m![0].length;
    while (text[i] === "[") {
      const end = text.indexOf("]", i);
      if (end < 0 || end === i + 1) fail();
      tokens.push({ key: text.slice(i + 1, end) });
      i = end + 1;
    }
    if (i < text.length) {
      if (text[i] !== ".") fail();
      i += 1;
      if (i === text.length) fail();
    }
  }
  if (tokens.length === 0) fail();
  return tokens;
}

export function formatPath(path: Path): string {
  let out = "";
  for (const t of path) {
    if ("key" in t) out += `[${t.key}]`;
    else out += out ? `.${t.name}` : t.name;
  }
  return out;
}

/** `support` が `target` を支えるか（`support` が `target` と同じか、その祖先） */
export function covers(support: Path, target: Path): boolean {
  if (support.length > target.length) return false;
  return support.every((s, i) => {
    const t = target[i]!;
    if ("name" in s) return "name" in t && s.name === t.name;
    return "key" in t && (s.key === "*" || s.key === t.key);
  });
}

export interface Leaf {
  path: Path;
  text: string;
  value: unknown;
}

/**
 * 値のある項目（葉）を列挙する。null、空文字、空の配列、false は値なしとみなす
 */
export function leaves(data: unknown): Leaf[] {
  const out: Leaf[] = [];
  const walk = (value: unknown, path: Path) => {
    if (value === null || value === undefined || value === "" || value === false) return;
    if (Array.isArray(value)) {
      if (value.length === 0) return;
      const last = path[path.length - 1];
      const keyFn = last && "name" in last ? KEYED_ARRAYS[last.name] : undefined;
      if (keyFn && value.every((v) => v !== null && typeof v === "object" && !Array.isArray(v))) {
        for (const item of value as Record<string, unknown>[]) {
          const key = keyFn(item);
          if (key === undefined) continue;
          walk(item, [...path, { key }]);
        }
        return;
      }
      out.push({ path, text: formatPath(path), value });
      return;
    }
    if (typeof value === "object") {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        walk(v, [...path, { name: k }]);
      }
      return;
    }
    out.push({ path, text: formatPath(path), value });
  };
  walk(data, []);
  return out;
}

/** 出典が要らない項目。識別子、外部へのリンク、このプロジェクトの管理用の値（docs/adr/0002） */
const EXEMPT_TOP = new Set([
  "id",
  "type",
  "aliases",
  "external_ids",
  "streaming",
  "official_urls",
  "lyrics_url",
  "sources",
  "conflicts",
  "imported_from",
  "redirects",
  "updated",
  "tier",
  "related",
  "reflected",
  "reported_only",
]);
const EXEMPT_NAME_PARTS = new Set(["kana", "romaji", "en"]);

export function isExempt(path: Path): boolean {
  const first = path[0];
  if (!first || !("name" in first)) return false;
  if (EXEMPT_TOP.has(first.name)) return true;
  if (first.name === "name" || first.name === "real_name") {
    const second = path[1];
    if (second && "name" in second && EXEMPT_NAME_PARTS.has(second.name)) return true;
  }
  // 各所の note はこのプロジェクトの補足
  const last = path[path.length - 1];
  return !!last && "name" in last && last.name === "note";
}

/** 出典が必須の項目（値があり、除外されていないもの） */
export function requiredLeaves(data: Record<string, unknown>): Leaf[] {
  if (data.type === "source") return [];
  return leaves(data).filter((leaf) => !isExempt(leaf.path));
}
