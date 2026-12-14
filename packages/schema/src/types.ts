// 実体の種類と、data/ のフォルダの対応（docs/PLAN.md §4、§5.2）

export const TYPE_DIRS = {
  person: "people",
  group: "groups",
  organization: "organizations",
  work: "works",
  recording: "recordings",
  "release-group": "release-groups",
  release: "releases",
  tour: "tours",
  performance: "performances",
  venue: "venues",
  production: "productions",
  appearance: "appearances",
  publication: "publications",
  feature: "features",
  award: "awards",
  milestone: "milestones",
  quote: "quotes",
  "cultural-reference": "cultural-references",
  distribution: "distributions",
  news: "news",
  source: "sources",
} as const;

export type EntityType = keyof typeof TYPE_DIRS;
export type EntityDir = (typeof TYPE_DIRS)[EntityType];

export const ENTITY_TYPES = Object.keys(TYPE_DIRS) as EntityType[];

export const DIR_TO_TYPE = Object.fromEntries(
  Object.entries(TYPE_DIRS).map(([type, dir]) => [dir, type]),
) as Record<EntityDir, EntityType>;

export function isEntityType(value: string): value is EntityType {
  return Object.hasOwn(TYPE_DIRS, value);
}

export function isEntityDir(value: string): value is EntityDir {
  return Object.hasOwn(DIR_TO_TYPE, value);
}

/** スラッグ: ASCII の小文字ケバブケース（§5.2） */
export const SLUG_PATTERN = "[a-z0-9]+(?:-[a-z0-9]+)*";
export const SLUG_RE = new RegExp(`^${SLUG_PATTERN}$`);

/** `種類/スラッグ` に、任意で `#番号`（章や曲順の位置）が付いた参照 */
export const REF_RE = new RegExp(
  `^(${Object.values(TYPE_DIRS).join("|")})/(${SLUG_PATTERN})(?:#([0-9]+(?:\\.[0-9]+)?))?$`,
);

/** 本人の ID。本名や出身地などは、この人物にだけ書ける（docs/PRIVACY-POLICY.md） */
export const MATSUURA_ID = "people/matsuura-aya";
