// 種類をまたいで使う部品（docs/PLAN.md §5.4、§5.6、docs/adr/0002）
import { z } from "zod";
import { SLUG_PATTERN, TYPE_DIRS, type EntityDir } from "./types.ts";

/** 指定した種類の実体への参照。`anchor` を許すと `#番号` を付けられる */
export function ref(dirs: readonly EntityDir[], options: { anchor?: boolean } = {}) {
  const anchor = options.anchor ? "(?:#[0-9]+(?:\\.[0-9]+)?)?" : "";
  return z
    .string()
    .regex(new RegExp(`^(?:${dirs.join("|")})/${SLUG_PATTERN}${anchor}$`), {
      message: `${dirs.join(" / ")} の ID を書く（例: ${dirs[0]}/slug）`,
    });
}

export const anyRef = ref(Object.values(TYPE_DIRS));
export const personRef = ref(["people"]);
export const agentRef = ref(["people", "groups"]);
export const creditTargetRef = ref(["people", "groups", "organizations"]);

const YEAR = "\\d{4}";
const MONTH = "(?:0[1-9]|1[0-2])";
const DAY = "(?:0[1-9]|[12]\\d|3[01])";
const SINGLE = `${YEAR}(?:-${MONTH}(?:-${DAY})?)?\\??`;

/**
 * 日付。EDTF の部分集合（§5.6）
 * `YYYY-MM-DD`、`YYYY-MM`、`YYYY`、末尾の `?`、範囲の `/`（片側が開いていれば `..`）、
 * 期間のうちのどれか 1 日の `[A..B]`（D-011）
 */
export const EdtfDate = z
  .string()
  .regex(
    new RegExp(`^(?:${SINGLE}|(?:${SINGLE}|\\.\\.)/(?:${SINGLE}|\\.\\.)|\\[${SINGLE}\\.\\.${SINGLE}\\])$`),
    {
      message: "日付は YYYY-MM-DD、YYYY-MM、YYYY（不確実なら末尾に ?、範囲は /、期間のうちの 1 日は [A..B]）で書く",
    },
  )
  .refine((value) => value !== "../..", { message: "範囲の両側を .. にはできない" });

/** 正確な日（更新日、取得日など） */
export const Day = z
  .string()
  .regex(new RegExp(`^${YEAR}-${MONTH}-${DAY}$`), { message: "YYYY-MM-DD で書く" });

const text = z.string().min(1);
export const nullableText = text.nullish();

export const Name = z.strictObject({
  ja: text,
  kana: nullableText,
  romaji: nullableText,
  en: nullableText,
});

export const ExternalIds = z.strictObject({
  wikidata: z.string().regex(/^Q\d+$/).nullish(),
  musicbrainz: z
    .string()
    .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
    .nullish(),
  discogs: nullableText,
  ndl: nullableText,
});

export const Streaming = z.strictObject({
  spotify: nullableText,
  apple_music: nullableText,
  youtube_music: nullableText,
  youtube: nullableText,
});

/** 出典の参照。`supports` に、その出典が支える項目のパスを書く（docs/adr/0002） */
export const SourceRef = z.strictObject({
  ref: ref(["sources"]),
  supports: z.array(text).min(1),
  note: nullableText,
});

/**
 * 出典同士の食い違い。`adopted` と `reason` の両方があれば解決済みとみなす（D-005）
 */
export const Conflict = z.strictObject({
  field: text,
  values: z
    .array(z.strictObject({ value: z.unknown(), sources: z.array(ref(["sources"])).min(1) }))
    .min(2),
  adopted: z.unknown().optional(),
  reason: nullableText,
});

/** 名義。クレジットの表記どおりの文字列と、人物・グループの ID の並び（§5.1） */
export const ArtistCredit = z.strictObject({
  text,
  parts: z
    .array(
      z.strictObject({
        ref: agentRef.nullish(),
        as: text,
        join: z.string().nullish(),
      }),
    )
    .min(1),
});

export const CREDIT_ROLES = [
  "lyricist",
  "composer",
  "arranger",
  "producer",
  "director",
  "performer",
  "chorus",
  "programming",
  "recording-engineer",
  "mixing-engineer",
  "choreographer",
  "other",
] as const;

export const Credit = z.strictObject({
  role: z.enum(CREDIT_ROLES),
  ref: creditTargetRef.nullish(),
  as: text,
  instrument: nullableText,
  note: nullableText,
});

export const Period = z.strictObject({
  from: EdtfDate.nullish(),
  to: EdtfDate.nullish(),
  note: nullableText,
});

export const TIERS = ["T1", "T2", "T3"] as const;
export const Tier = z.enum(TIERS);
