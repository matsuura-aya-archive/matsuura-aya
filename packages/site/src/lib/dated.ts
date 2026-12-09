// 日付のそろった出来事（トップの「今日は何の日？」と 2008 のカレンダー。D-082、D-090）
import { all, str } from "./data.ts";
import { KIND_RG, titleOf, whereOf } from "./html.ts";
import { pathOfId } from "./urls.ts";

export type Dated = { d: string; t: string; u: string };

export const dated: Dated[] = [
  ...all("release-group").map((e) => ({ d: str(e.data.first_release_date), t: `『${titleOf(e.data)}』発売（${KIND_RG[str(e.data.kind)] ?? ""}）`, u: pathOfId(str(e.data.id)) })),
  ...all("performance").map((e) => ({ d: str(e.data.date), t: `${titleOf(e.data)}${whereOf(e.data) ? `（${whereOf(e.data)}）` : ""}`, u: pathOfId(str(e.data.id)) })),
  ...all("milestone").map((e) => ({ d: str(e.data.date), t: str(e.data.description), u: pathOfId(str(e.data.id)) })),
].filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.d));

/** 出来事のある月日（MM-DD）。カレンダーで押せる日 */
export const datedDays = [...new Set(dated.map((x) => x.d.slice(5)))].sort();
