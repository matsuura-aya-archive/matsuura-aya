// 人物とグループのページの段（D-117）。松浦亜弥との記録を、作品、手がけた楽曲、共演したライブにまとめる。
// 中身は登録した記録の集計で、出典は各行の先のページにある
import { all, byId, str, sung, sungGroup, sungRecording, type D } from "./data.ts";
import { fmtDate, groupsOfWork, valueLabel } from "./entity.ts";
import { dot, esc, KIND_RG, link, span, titleOf } from "./html.ts";

export const MATSUURA = "people/matsuura-aya";

/** 段の HTML と、段で見せたので「関連するページ」から外す ID */
export type Section = { title: string; html: string; ids: string[] };

const start = (v: unknown) => /\d{4}(-\d{2}){0,2}/.exec(str(v))?.[0] ?? "";
const end = (v: unknown) => str(v).match(/\d{4}(-\d{2}){0,2}/g)?.at(-1) ?? "";
const order = (a: string, b: string) => (a || "9999").localeCompare(b || "9999");
const FOLD = 30;
const table = (heads: string[], rows: string[]) =>
  `<table class="list sched"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
const fold = (label: string, html: string) => `<details><summary>${label}</summary>${html}</details>`;

/** 名義に入っている作品。松浦が歌わない作品は畳む */
export function creditedGroups(id: string): Section | null {
  const gs = all("release-group").map((e) => e.data as D)
    .filter((g) => ((g.artist_credit?.parts as D[] | undefined) ?? []).some((p) => p.ref === id))
    .sort((a, b) => order(start(a.first_release_date), start(b.first_release_date)));
  if (!gs.length) return null;
  const rows = (xs: D[]) => table(["発売日", "種類", "題名"], xs.map((g) => `<tr><td class="shrink"><span class="date">${dot(g.first_release_date)}</span></td><td class="shrink">${esc(KIND_RG[str(g.kind)] ?? g.kind)}</td><td>${link(g.id)}</td></tr>`));
  const own = gs.filter(sungGroup), rest = gs.filter((g) => !sungGroup(g));
  return {
    title: `作品（${gs.length}）`,
    html: `${own.length ? rows(own) : ""}${rest.length ? fold(`松浦亜弥が歌っていない作品（${rest.length}）`, rows(rest)) : ""}`,
    ids: gs.map((g) => str(g.id)),
  };
}

/** 手がけた楽曲（作詞・作曲は楽曲、編曲などは音源のクレジットから）。松浦が歌う曲を先に出し、ほかは畳む */
export function creditedWorks(id: string): Section | null {
  type Row = { target: string; title: string; date: string; roles: Set<string> };
  const own = new Map<string, Row>(), rest = new Map<string, Row>();
  const ids: string[] = [];
  const add = (d: D, mine: boolean, credits: D[]) => {
    const roles = credits.filter((c) => c.ref === id).map((c) => valueLabel("role", c.role));
    if (!roles.length) return;
    ids.push(str(d.id));
    const work = d.type === "recording" && d.work ? str(d.work) : str(d.id);
    const m = mine ? own : rest;
    if (!m.has(work)) {
      const date = [...(groupsOfWork.get(work) ?? [])].map((g) => start((byId.get(g)?.data as D | undefined)?.first_release_date)).filter(Boolean).sort()[0] ?? "";
      m.set(work, { target: work, title: titleOf((byId.get(work)?.data as D | undefined) ?? d), date, roles: new Set() });
    }
    for (const r of roles) m.get(work)!.roles.add(r);
  };
  for (const e of all("work")) add(e.data as D, sung.has(str(e.data.id)), (e.data.credits as D[] | undefined) ?? []);
  for (const e of all("recording")) add(e.data as D, sungRecording(e.data as D), (e.data.credits as D[] | undefined) ?? []);
  if (!ids.length) return null;
  const rows = (m: Map<string, Row>) => table(["初出", "曲名", "担当"], [...m.values()].sort((a, b) => order(a.date, b.date) || a.title.localeCompare(b.title, "ja")).map((r) => `<tr><td class="shrink"><span class="date">${dot(r.date)}</span></td><td>${link(r.target, r.title)}</td><td class="shrink">${[...r.roles].map(esc).join("・")}</td></tr>`));
  const ownHtml = own.size ? `<h3 class="sub">松浦亜弥が歌った曲（${own.size} 曲）</h3>${own.size > FOLD ? fold("曲の一覧を開く", rows(own)) : rows(own)}` : "";
  return { title: "手がけた楽曲", html: `${ownHtml}${rest.size ? fold(`ほかの歌手の曲・音源（${rest.size} 曲）`, rows(rest)) : ""}`, ids };
}

/** 出演者か歌唱メンバーに入っている公演。ツアーは 1 行にまとめる（LIVE の一覧と同じ。D-113） */
export function sharedLives(id: string): Section | null {
  const perfs = all("performance").map((e) => e.data as D)
    .filter((p) => ((p.performers as string[] | undefined) ?? []).includes(id) || ((p.setlist as D[] | undefined) ?? []).some((s) => ((s.performers as string[] | undefined) ?? []).includes(id)));
  if (!perfs.length) return null;
  // 松浦のいるグループは、共演ではなくグループとしての出演
  const joined = matsuuraGroups().some((g) => g.group.id === id);
  const groups = new Map<string, D[]>();
  for (const p of perfs) {
    const k = str(p.tour) || str(p.id);
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  const rows = [...groups].map(([k, ps]) => {
    const from = ps.map((p) => start(p.date)).filter(Boolean).sort()[0] ?? "";
    const to = ps.map((p) => end(p.date)).filter(Boolean).sort().at(-1) ?? "";
    return { from, html: `<tr><td class="shrink"><span class="date">${ps.length === 1 ? fmtDate(ps[0]!.date) : from ? span(from, to) : ""}</span></td><td>${link(k)}</td><td class="num shrink">${ps.length} 公演</td></tr>` };
  }).sort((a, b) => order(a.from, b.from));
  return { title: `${joined ? "" : "共演した"}ライブ・出演（${perfs.length} 公演）`, html: table(["時期", "ツアー・公演", "公演数"], rows.map((r) => r.html)), ids: [...groups.keys(), ...perfs.map((p) => str(p.id))] };
}

/** 松浦が参加したグループ（時期は松浦の在籍。なければ日付なし）を、古い順に */
export function matsuuraGroups(): { group: D; from: string; when: string }[] {
  return all("group").map((e) => e.data as D).flatMap((g) => {
    const m = ((g.members as D[] | undefined) ?? []).find((x) => x.person === MATSUURA);
    if (!m) return [];
    const when = m.from ? span(m.from, m.to) : m.to ? `〜${dot(m.to)}` : "";
    return [{ group: g, from: start(m.from), when }];
  }).sort((a, b) => order(a.from, b.from));
}
