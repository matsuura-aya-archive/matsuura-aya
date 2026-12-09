// URL の種類の名前（D-081）。データの ID（`works/addicted`）は変えず、URL だけを読者向けの英語名にする。
// サイトのページと、のちの JSON の書き出しは、この表だけを使う
import { TYPE_DIRS, type EntityType } from "@aya/schema";

const READER_DIR: Partial<Record<EntityType, string>> = {
  work: "songs",
  "release-group": "discography",
  release: "editions",
};

/** 種類の URL の名前（例: work → songs） */
export function urlDir(type: string): string {
  return READER_DIR[type as EntityType] ?? TYPE_DIRS[type as EntityType] ?? type;
}

/** データのフォルダの名前（works）から URL の名前（songs）へ */
const BY_DATA_DIR = new Map(Object.entries(TYPE_DIRS).map(([type, dir]) => [dir as string, urlDir(type)]));

/** 実体の ID（`works/addicted`、`performances/x#3`）から、base を除いたパス（`songs/addicted/`、`performances/x/#3`） */
export function pathOfId(id: string): string {
  const [base, anchor] = id.split("#");
  const [dir, slug] = base!.split("/");
  return `${BY_DATA_DIR.get(dir!) ?? dir}/${slug}/${anchor ? `#${anchor}` : ""}`;
}

/** サイトの base（プレビューはブランチごとのパスで配る。astro.config.mjs と同じ環境変数） */
export const BASE = (process.env.AYA_BASE_PATH ?? "/").replace(/\/?$/, "/");
export const withBase = (path: string) => `${BASE}${path.replace(/^\//, "")}`;

/** 公開の URL（JSON-LD の @id、llms.txt など。astro.config.mjs の site と同じ環境変数） */
export const SITE_URL = new URL(BASE, process.env.AYA_SITE_URL ?? "http://localhost").href;
export const absUrl = (path: string) => new URL(path.replace(/^\//, ""), SITE_URL).href;

/** 機械向けの JSON と Markdown の URL（`/api/v1/works/addicted.json`。内部 ID のパスに固定。D-081） */
export const apiUrl = (id: string, ext: "json" | "md") => withBase(`api/v1/${id}.${ext}`);
