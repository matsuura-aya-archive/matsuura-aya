// 歌唱の統計と会場の地図の部品（#173。D-082、PLAN §2.6）。
// 棒は表の中の CSS の棒で描く（JavaScript がなくても数字を表で読める。当時風に飾りを少なく）
import { all, sung, sungPerfsOfWork, str, type D } from "./data.ts";
import { esc, href, titleOf } from "./html.ts";
import { BASE } from "./urls.ts";

export type BarRow = { label: string; n: number; url?: string };

/** 横の棒の表。cls は棒の色（bar-live など。history と同じ） */
export function barsTable(rows: BarRow[], unit: string, cls = "bar-live"): string {
  const max = Math.max(1, ...rows.map((r) => r.n));
  const body = rows
    .map((r) => `<tr><th>${r.url ? `<a href="${esc(r.url)}">${esc(r.label)}</a>` : esc(r.label)}</th><td class="bars"><span class="bar ${cls}" style="width:${(r.n / max) * 96}%"></span></td><td class="num">${r.n}${esc(unit)}</td></tr>`)
    .join("");
  // JavaScript が動くときは chart.js が Plot の図にし、表は「数字の表で見る」にたたむ（PLAN §2.6）
  return `<div class="chart" data-base="${esc(BASE)}" data-unit="${esc(unit)}" data-color="${esc(cls)}"><table class="info yearbars"><tbody>${body}</tbody></table></div><script src="${esc(BASE)}chart.js"></script>`;
}

const yearOf = (v: unknown) => /\d{4}/.exec(str(v))?.[0] ?? "";

/** 年ごとの数。最初の年から最後の年まで、0 の年も行にする */
export function byYear(dates: unknown[]): BarRow[] {
  const m = new Map<string, number>();
  for (const d of dates) {
    const y = yearOf(d);
    if (y) m.set(y, (m.get(y) ?? 0) + 1);
  }
  const ys = [...m.keys()].map(Number).sort((a, b) => a - b);
  if (!ys.length) return [];
  const out: BarRow[] = [];
  for (let y = ys[0]!; y <= ys.at(-1)!; y++) out.push({ label: String(y), n: m.get(String(y)) ?? 0 });
  return out;
}

/** LIVE の一覧の上に出す、歌唱の統計（年ごとの公演数、よく歌った曲） */
export function liveStats(): string {
  const perfs = all("performance").map((e) => e.data as D);
  const years = barsTable(byYear(perfs.map((p) => p.date)), " 公演");
  const top = [...sungPerfsOfWork.entries()]
    .filter(([w]) => sung.has(w))
    .map(([w, ps]) => ({ w, n: ps.length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 20);
  const songs = barsTable(
    top.map((x) => ({ label: titleOf(all("work").find((e) => e.data.id === x.w)!.data as D), n: x.n, url: href(x.w) })),
    " 回",
    "bar-rel",
  );
  return `<details class="stats"><summary>歌唱の統計を見る（年ごとの公演数、よく歌った曲）</summary><h3 class="sub">年ごとの公演・出演の数</h3>${years}<h3 class="sub">よく歌った曲（曲順の分かる公演で数えた回数。上位 20 曲）</h3>${songs}<p class="small">※ 曲順の分かっている公演だけで数えています。合同公演は、松浦亜弥さん（と、松浦亜弥さんの加わったグループ）が歌った曲だけを数えています。</p></details>`;
}

/** 会場の地図（D-083: 押してから読み込む。押すまで外部に送らない）。座標のある会場だけ */
export function venueMap(base: string, focus?: string): string {
  const counts = new Map<string, number>();
  for (const p of all("performance")) {
    const v = str(p.data.venue);
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  const points = all("venue")
    .map((e) => e.data as D)
    .filter((v) => v.coordinates?.lat !== undefined && v.coordinates?.lon !== undefined && (!focus || v.id === focus))
    .map((v) => ({ n: titleOf(v), u: href(str(v.id)), c: counts.get(str(v.id)) ?? 0, x: Number(v.coordinates.lon), y: Number(v.coordinates.lat) }));
  if (!points.length) return "";
  const note = focus ? "" : `<p class="small">座標の分かっている ${points.length} 会場を出しています（全 ${all("venue").length} 会場）。丸の大きさは公演の数です。</p>`;
  return `<div class="map-box">${note}<p><button type="button" class="player-btn map-btn" data-base="${esc(base)}">▶ 地図を表示する</button> <span class="small">※押すと、地図の部品と OpenFreeMap の地図を読み込みます</span></p><div class="map" hidden></div><script type="application/json" class="map-data">${JSON.stringify(points).replace(/</g, "\\u003c")}</script><script src="${esc(base)}map.js"></script></div>`;
}
