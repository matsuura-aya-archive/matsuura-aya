// 更新欄の文（TOP の「Update / 更新履歴」と、上の流れる帯。D-111）。その日に追加した主なものの名前を 3 件まで出し、残りは件数にする
import { byId, UPDATE_KINDS, updates, type Update } from "./data.ts";
import { esc, href, titleOf } from "./html.ts";

const SHOW = 3;

type Named = { id: string; kind: string; title: string };

/** 名前を出すもの（同じ名前は 1 度だけ。同じツアーの公演など）と、残りの件数 */
function pick(u: Update): { named: Named[]; rest: number } {
  const named: Named[] = [];
  const seen = new Set<string>();
  let covered = 0;
  for (const id of u.added) {
    const title = titleOf(byId.get(id)!.data);
    const key = `${id.split("/")[0]}\t${title}`;
    if (seen.has(key)) {
      covered++;
      continue;
    }
    if (named.length >= SHOW) continue;
    seen.add(key);
    named.push({ id, kind: UPDATE_KINDS[id.split("/")[0]!]!, title });
    covered++;
  }
  return { named, rest: u.added.length - covered };
}

export type UpdateText = { date: string; t03: string; t08: string; html03: string; html08: string };

function text(u: Update, link: boolean): { t03: string; t08: string } {
  const { named, rest } = pick(u);
  const name = (x: Named) => (link ? `${x.kind}『<a href="${href(x.id)}">${esc(x.title)}</a>』` : `${x.kind}『${x.title}』`);
  const names = named.map(name).join("、");
  const n03 = (n: number) => `${n.toLocaleString("ja-JP")} 件`;
  const n08 = (n: number) => `${n.toLocaleString("ja-JP")}件`;
  const add03 = names && `${names}${rest ? `ほか ${n03(rest)}` : ""}を追加しました！`;
  const add08 = names && `${names}${rest ? `ほか${n08(rest)}` : ""}を追加`;
  const mod03 = u.modified ? `${n03(u.modified)}の情報を更新しました♪` : "";
  const mod08 = u.modified ? `${n08(u.modified)}の情報を更新` : "";
  return { t03: [add03, mod03].filter(Boolean).join("　"), t08: [add08, mod08].filter(Boolean).join("／") };
}

export const updateTexts: UpdateText[] = updates
  .map((u) => {
    const plain = text(u, false);
    const html = text(u, true);
    return { date: u.date, ...plain, html03: html.t03, html08: html.t08 };
  })
  .filter((x) => x.t03);
