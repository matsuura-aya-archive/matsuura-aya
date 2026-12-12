// 一覧のページの中身（#170。D-082: 即時の絞り込み・並べ替え・件数）。
// 種類ごとに、表の列、行の値（data-*）、絞り込み、並べ替えを決める。描画は components/ListPage.astro
import { all, byId, statuses, str, sung, sungGroup, sungPerfsOfWork, type D } from "./data.ts";
import { liveStats, venueMap } from "./stats.ts";
import { BASE } from "./urls.ts";
import { artistCredit, backrefs, groupsOfWork, TYPE_LABEL, valueLabel } from "./entity.ts";
import { dot, esc, FORMAT, KIND_RG, link, nameJa, PERF_KIND, T, titleOf } from "./html.ts";

export type Row = {
  cells: string[];
  /** 絞り込みと並べ替えの値（data-*）。複数の値は空白で区切る */
  data: Record<string, string | number>;
  /** 年の見出し（日付の順のとき） */
  year?: string;
};
export type Filter = { key: string; label: string; options: [string, string][] };
export type Sort = { label: string; key: string; desc?: boolean; num?: boolean };
export type ListDef = {
  title: string;
  current: string;
  description: string;
  lead: string;
  /** 件数の数え方（作品、曲、公演…） */
  unit: string;
  heads: string[];
  rows: Row[];
  filters: Filter[];
  sorts: Sort[];
  /** 説明の下、絞り込みの上に出す HTML（統計、地図。#173） */
  extra?: string;
  /** 日付の並べ替えのキー（年の見出しを出す） */
  dateKey?: string;
};

const yearOf = (v: unknown) => /\d{4}/.exec(str(v))?.[0] ?? "";
/** 並べるための日付。範囲（[A..B]、A/B）は始めの日付 */
const dateKey = (v: unknown) => /\d{4}(-\d{2}){0,2}/.exec(str(v))?.[0] ?? "9999";
const reading = (d: D) => str(d.name?.kana ?? titleOf(d));
const statusMark = (id: unknown) => {
  const s = statuses.get(str(id))?.state;
  return s && s !== "verified" ? ` <span class="st st-unverified">${s === "partial" ? "一部未確認" : "未確認"}</span>` : "";
};

/** 値の出てくる順に、選択肢を作る（ラベルは labels、なければ値のまま） */
function optionsOf(rows: Row[], key: string, labels: Record<string, string> = {}, sort?: "desc"): [string, string][] {
  const vals = [...new Set(rows.flatMap((r) => str(r.data[key]).split(" ").filter(Boolean)))];
  const ordered = Object.keys(labels).length ? [...Object.keys(labels).filter((k) => vals.includes(k)), ...vals.filter((v) => !(v in labels)).sort()] : vals.sort();
  if (sort === "desc") ordered.reverse();
  return ordered.map((v) => [v, labels[v] ?? v]);
}
const yearFilter = (rows: Row[]): Filter => ({ key: "year", label: "年", options: optionsOf(rows, "year").filter(([v]) => v) });
const BY_DATE: Sort[] = [
  { label: "日付（古い順）", key: "date" },
  { label: "日付（新しい順）", key: "date", desc: true },
];
const BY_TITLE: Sort = { label: "名前（読みの順）", key: "title" };

// ---------- DISCOGRAPHY ----------
function discography(): ListDef {
  const rows: Row[] = all("release-group").filter((e) => sungGroup(e.data as D)).map((e) => {
    const d = e.data as D;
    const chart = (d.chart as D[] | undefined)?.[0];
    return {
      year: yearOf(d.first_release_date),
      data: { kind: str(d.kind), year: yearOf(d.first_release_date), date: dateKey(d.first_release_date), title: reading(d), peak: chart?.peak ?? 999 },
      cells: [
        `<span class="date">${dot(d.first_release_date) || "発売日不明"}</span>`,
        `<span class="tag tag-${esc(d.kind)}">${KIND_RG[str(d.kind)] ?? esc(d.kind)}</span>`,
        `${link(d.id)}${statusMark(d.id)}`,
        chart ? `${chart.peak} 位` : "",
      ],
    };
  });
  return {
    title: "ディスコグラフィ", current: "ディスコグラフィ", description: "松浦亜弥のシングル・アルバム・映像作品の一覧", unit: "作品",
    lead: T("シングル・アルバム・映像作品の一覧です♪ 題名をクリックすると、盤ごとの品番や収録曲が見られますヨ☆", "シングル・アルバム・映像作品の一覧です。題名をクリックすると、盤ごとの品番や収録曲をご覧いただけます。"),
    heads: ["発売日", "種類", "題名", "最高位"], rows,
    filters: [{ key: "kind", label: "種類", options: optionsOf(rows, "kind", KIND_RG) }, yearFilter(rows)],
    sorts: [{ label: "発売日（古い順）", key: "date" }, { label: "発売日（新しい順）", key: "date", desc: true }, { label: "題名（読みの順）", key: "title" }, { label: "オリコン最高位", key: "peak", num: true }],
    dateKey: "date",
  };
}

// ---------- 楽曲（松浦が歌った楽曲だけ。D-077） ----------
function songs(): ListDef {
  const rows: Row[] = all("work")
    .filter((e) => sung.has(str(e.data.id)))
    .map((e) => {
      const d = e.data as D;
      const first = [...(groupsOfWork.get(str(d.id)) ?? [])]
        .map((g) => byId.get(g)?.data as D)
        .filter((g) => g?.first_release_date)
        .sort((a, b) => dateKey(a.first_release_date).localeCompare(dateKey(b.first_release_date)))[0];
      const n = sungPerfsOfWork.get(str(d.id))?.length ?? 0;
      const credit = ((d.credits as D[]) ?? []).filter((c) => c.role === "lyricist" || c.role === "composer");
      const who = (role: string) => credit.filter((c) => c.role === role).map((c) => esc(c.as ?? nameJa(byId.get(str(c.ref))?.data))).join("、");
      const creditText = [who("lyricist") && `作詞：${who("lyricist")}`, who("composer") && `作曲：${who("composer")}`].filter(Boolean).join("　");
      return {
        year: yearOf(first?.first_release_date),
        data: { year: yearOf(first?.first_release_date), date: dateKey(first?.first_release_date), title: reading(d), sung: n, live: n ? "yes" : "no" },
        cells: [
          `${link(d.id)}${statusMark(d.id)}${creditText ? `<div class="credit">${creditText}</div>` : ""}`,
          first ? `<span class="date">${dot(first.first_release_date)}</span> <span class="small">${link(first.id)}</span>` : `<span class="none">－</span>`,
          n ? `${n} 回` : "",
        ],
      };
    });
  return {
    title: "楽曲", current: "楽曲", description: "松浦亜弥が歌った楽曲の一覧", unit: "曲",
    lead: T("松浦亜弥さんが歌った楽曲の一覧です♪ ライブで歌った回数も分かりますヨ☆", "松浦亜弥さんが歌った楽曲の一覧です。初めて収録された作品と、記録のある歌唱の回数を載せています。"),
    heads: ["曲名", "初めて収録された作品", "歌唱"], rows,
    filters: [yearFilter(rows), { key: "live", label: "歌唱の記録", options: [["yes", "あり"], ["no", "なし"]] }],
    sorts: [{ label: "曲名（読みの順）", key: "title" }, { label: "初出（古い順）", key: "date" }, { label: "初出（新しい順）", key: "date", desc: true }, { label: "歌唱の回数（多い順）", key: "sung", desc: true, num: true }],
    dateKey: "date",
  };
}

// ---------- LIVE（公演と出演） ----------
const SHOW_KIND: Record<string, string> = { solo: "単独", joint: "合同", "dinner-show": "ディナーショー", fanclub: "ファンクラブ", ...PERF_KIND };
function performances(): ListDef {
  const rows: Row[] = all("performance").map((e) => {
    const d = e.data as D;
    const tour = d.tour ? (byId.get(str(d.tour))?.data as D | undefined) : undefined;
    // 単独・合同はツアーの種類。ツアーに属さないものは公演の種類
    const kind = tour?.kind && tour.kind !== "other" ? str(tour.kind) : str(d.kind);
    const venue = byId.get(str(d.venue))?.data as D | undefined;
    const songsN = ((d.setlist as D[] | undefined) ?? []).length;
    return {
      year: yearOf(d.date),
      data: { kind, year: yearOf(d.date), date: `${dateKey(d.date)}${str(d.slot)}`, title: reading(d), pref: str(venue?.prefecture), setlist: songsN ? "yes" : "no", songs: songsN },
      cells: [
        `<span class="date">${dot(d.date)}</span>`,
        `<span class="tag tag-live">${esc(SHOW_KIND[kind] ?? kind)}</span>`,
        `${link(d.id)}${statusMark(d.id)}`,
        `${venue ? link(venue.id) : ""}${d.slot ? ` <span class="small">${esc(d.slot)}</span>` : ""}`,
        songsN ? `${songsN} 曲` : "",
      ],
    };
  });
  return {
    title: "ライブ", current: "ライブ", description: "松浦亜弥の公演・出演の一覧", unit: "公演",
    lead: T("コンサートやテレビで歌った記録の一覧です☆ 曲順の分かる公演は、曲数も出ていますヨ♪", "コンサートやテレビなどの公演・出演の一覧です。曲順の分かっている公演は、曲数を載せています。"),
    heads: ["日付", "区分", "公演", "会場", "曲順"], rows,
    extra: liveStats(),
    filters: [{ key: "kind", label: "区分", options: optionsOf(rows, "kind", SHOW_KIND) }, yearFilter(rows), { key: "setlist", label: "曲順", options: [["yes", "あり"], ["no", "なし"]] }],
    sorts: [...BY_DATE, { label: "曲数（多い順）", key: "songs", desc: true, num: true }],
    dateKey: "date",
  };
}

// ---------- 人物 ----------
function people(): ListDef {
  const writers = new Set<string>();
  for (const t of ["work", "recording"]) for (const e of all(t)) for (const c of (e.data.credits as D[] | undefined) ?? []) if (c.ref) writers.add(str(c.ref));
  const costars = new Set<string>();
  for (const e of all("performance")) {
    for (const p of (e.data.performers as string[] | undefined) ?? []) costars.add(p);
    for (const s of (e.data.setlist as D[] | undefined) ?? []) for (const p of (s.performers as string[] | undefined) ?? []) costars.add(p);
  }
  const members = new Set<string>();
  for (const e of all("group")) for (const m of (e.data.members as D[] | undefined) ?? []) members.add(str(m.person));
  const ROLES: Record<string, string> = { writer: "作家", costar: "共演", member: "グループのメンバー", other: "その他" };
  const rows: Row[] = all("person").map((e) => {
    const d = e.data as D;
    const id = str(d.id);
    const roles = [writers.has(id) && "writer", costars.has(id) && "costar", members.has(id) && "member"].filter(Boolean) as string[];
    if (!roles.length) roles.push("other");
    const n = backrefs.get(id)?.size ?? 0;
    return {
      data: { role: roles.join(" "), title: reading(d), refs: n },
      cells: [`${link(d.id)}${statusMark(d.id)}`, `<span class="small">${esc(d.name?.kana ?? "")}</span>`, roles.map((r) => `<span class="tag">${ROLES[r]}</span>`).join(" "), `${n}`],
    };
  });
  return {
    title: "人物", current: "", description: "松浦亜弥と関わりのある人物の一覧", unit: "人",
    lead: T("松浦亜弥さんと一緒にお仕事をした人たちの一覧です♪", "楽曲の作家、公演の共演者など、松浦亜弥さんと関わりのある人物の一覧です。"),
    heads: ["名前", "読み", "関わり", "記録"], rows,
    filters: [{ key: "role", label: "関わり", options: Object.entries(ROLES) }],
    sorts: [BY_TITLE, { label: "記録の数（多い順）", key: "refs", desc: true, num: true }],
  };
}

// ---------- その他の種類 ----------
function simple(type: string, opts: Partial<ListDef> & { heads: string[]; row: (d: D) => Row }): ListDef {
  const rows = all(type).map((e) => opts.row(e.data as D));
  return {
    title: TYPE_LABEL[type] ?? type, current: "", description: `${TYPE_LABEL[type]}の一覧`, unit: "件",
    lead: T(`${TYPE_LABEL[type]}の一覧です♪`, `${TYPE_LABEL[type]}の一覧です。`), rows, filters: [], sorts: [BY_TITLE],
    ...opts,
  };
}
const withRefs = (id: unknown) => backrefs.get(str(id))?.size ?? 0;

const DEFS: Record<string, () => ListDef> = {
  "release-group": discography,
  work: songs,
  performance: performances,
  person: people,
  release: () => {
    const def = simple("release", {
      heads: ["発売日", "形態", "盤", "品番"],
      row: (d) => ({
        year: yearOf(d.release_date),
        data: { format: str(d.format), year: yearOf(d.release_date), date: dateKey(d.release_date), title: reading(d) },
        cells: [`<span class="date">${dot(d.release_date) || "不明"}</span>`, esc(FORMAT[str(d.format)] ?? d.format), `${link(d.id)}${d.edition ? ` <span class="small">${esc(d.edition)}</span>` : ""}${statusMark(d.id)}`, `<span class="mono">${esc(d.catalog_number ?? "")}</span>`],
      }),
      sorts: [{ label: "発売日（古い順）", key: "date" }, { label: "発売日（新しい順）", key: "date", desc: true }, BY_TITLE],
      dateKey: "date",
      lead: T("CD・DVD などの盤ごとの一覧です♪ 初回盤や通常盤も別々に載っていますヨ☆", "CD・DVD などの盤ごとの一覧です。初回盤・通常盤なども 1 枚ずつ載せています。"),
    });
    def.filters = [{ key: "format", label: "形態", options: optionsOf(def.rows, "format", FORMAT) }, yearFilter(def.rows)];
    return def;
  },
  recording: () => {
    const def = simple("recording", {
      heads: ["音源", "バージョン", "名義", "長さ"],
      row: (d) => ({
        data: { version: str(d.version), title: reading(d) },
        cells: [`${link(d.id)}${statusMark(d.id)}`, esc(d.version_label ?? valueLabel("version", d.version)), artistCredit(d.artist_credit), esc(d.duration ?? "")],
      }),
      lead: T("録音（音源）の一覧です。同じ曲の別バージョンも分けて載せています☆", "録音（音源）の一覧です。同じ曲の別バージョンも分けて載せています。"),
    });
    def.filters = [{ key: "version", label: "バージョン", options: optionsOf(def.rows, "version", { original: "オリジナル", instrumental: "インストゥルメンタル", remix: "リミックス", other: "別バージョン" }) }];
    return def;
  },
  tour: () => {
    const def = simple("tour", {
      heads: ["期間", "区分", "ツアー", "公演"],
      row: (d) => {
        const from = d.period?.from ?? d.period;
        return {
          year: yearOf(from),
          data: { kind: str(d.kind), year: yearOf(from), date: dateKey(from), title: reading(d) },
          cells: [`<span class="date">${dot(d.period?.from)}${d.period?.to && d.period.to !== d.period.from ? `〜${dot(d.period.to)}` : ""}</span>`, `<span class="tag tag-live">${esc(SHOW_KIND[str(d.kind)] ?? d.kind)}</span>`, `${link(d.id)}${statusMark(d.id)}`, `${all("performance").filter((p) => p.data.tour === d.id).length}`],
        };
      },
      sorts: [...BY_DATE, BY_TITLE],
      dateKey: "date",
      lead: T("コンサートツアーの一覧です♪", "コンサートツアーの一覧です。"),
    });
    def.filters = [{ key: "kind", label: "区分", options: optionsOf(def.rows, "kind", SHOW_KIND) }, yearFilter(def.rows)];
    return def;
  },
  venue: () => {
    const def = simple("venue", {
      heads: ["会場", "都道府県", "公演"],
      row: (d) => {
        const n = all("performance").filter((p) => p.data.venue === d.id).length;
        return { data: { pref: str(d.prefecture), title: reading(d), perfs: n }, cells: [`${link(d.id)}${statusMark(d.id)}`, esc(d.prefecture ?? ""), `${n}`] };
      },
      sorts: [BY_TITLE, { label: "公演の数（多い順）", key: "perfs", desc: true, num: true }],
      lead: T("ライブをした会場の一覧です♪", "公演の会場の一覧です。"),
      extra: venueMap(BASE),
    });
    def.filters = [{ key: "pref", label: "都道府県", options: optionsOf(def.rows, "pref") }];
    return def;
  },
  group: () => {
    const def = simple("group", {
      heads: ["グループ", "種類", "活動期間"],
      row: (d) => {
        const p = (d.periods as D[] | undefined)?.[0];
        return { data: { kind: str(d.kind), title: reading(d), date: dateKey(p?.from) }, cells: [`${link(d.id)}${statusMark(d.id)}`, esc(valueLabel("kind", d.kind)), p ? `<span class="date">${dot(p.from)}〜${dot(p.to)}</span>` : ""] };
      },
      sorts: [BY_TITLE, { label: "活動の始め（古い順）", key: "date" }],
      lead: T("松浦亜弥さんが参加したグループや、共演したグループの一覧です♪", "松浦亜弥さんが参加したグループや、共演したグループの一覧です。"),
    });
    def.filters = [{ key: "kind", label: "種類", options: optionsOf(def.rows, "kind", { group: "グループ", unit: "ユニット", shuffle: "シャッフルユニット", project: "プロジェクト", other: "その他" }) }];
    return def;
  },
  milestone: () => {
    const KIND: Record<string, string> = { career: "活動", release: "発売", performance: "出演", personal: "私生活", other: "その他" };
    const def = simple("milestone", {
      heads: ["日付", "種類", "出来事"],
      row: (d) => ({
        year: yearOf(d.date),
        data: { kind: str(d.kind), year: yearOf(d.date), date: dateKey(d.date), title: str(d.description) },
        cells: [`<span class="date">${dot(d.date)}</span>`, `<span class="tag tag-ms">${esc(KIND[str(d.kind)] ?? d.kind)}</span>`, `${link(d.id, str(d.description).split("。")[0])}${statusMark(d.id)}`],
      }),
      sorts: BY_DATE,
      dateKey: "date",
      lead: T("デビューや卒業など、大きな出来事の一覧です☆", "デビューなどの主な出来事の一覧です。"),
    });
    def.filters = [{ key: "kind", label: "種類", options: optionsOf(def.rows, "kind", KIND) }, yearFilter(def.rows)];
    return def;
  },
  organization: () =>
    simple("organization", {
      heads: ["名前", "種類"],
      row: (d) => ({ data: { title: reading(d) }, cells: [`${link(d.id)}${statusMark(d.id)}`, esc(valueLabel("kind", d.kind))] }),
    }),
  production: () =>
    simple("production", {
      heads: ["番組・舞台", "種類", "期間"],
      row: (d) => ({ data: { title: reading(d), date: dateKey(d.period?.from) }, cells: [`${link(d.id)}${statusMark(d.id)}`, esc(valueLabel("kind", d.kind)), d.period ? `<span class="date">${dot(d.period.from)}〜${dot(d.period.to)}</span>` : ""] }),
      sorts: [BY_TITLE, { label: "始め（古い順）", key: "date" }],
      lead: T("出演したテレビ番組・ドラマ・舞台などの一覧です♪", "出演したテレビ番組・ドラマ・舞台などの一覧です。"),
    }),
  appearance: () => {
    const def = simple("appearance", {
      heads: ["日付", "番組", "種類"],
      row: (d) => {
        const kind = str((byId.get(str(d.production))?.data as D | undefined)?.kind);
        return {
          year: yearOf(d.date),
          data: { kind, year: yearOf(d.date), date: dateKey(d.date), title: titleOf(d) },
          cells: [`<span class="date">${dot(d.date)}</span>`, `${link(d.id, titleOf(d).replace(/（[^（]*）$/, ""))}${statusMark(d.id)}`, esc(valueLabel("kind", kind))],
        };
      },
      sorts: BY_DATE,
      dateKey: "date",
      lead: T("テレビやラジオなどに出演した回の一覧です♪ 当時の告知にある予定をもとにしたものもあります。", "テレビやラジオなどに出演した回の一覧です。当時の告知にある予定をもとにしたものを含みます。"),
    });
    def.filters = [{ key: "kind", label: "種類", options: optionsOf(def.rows, "kind").map(([v]) => [v, valueLabel("kind", v)]) }, yearFilter(def.rows)];
    return def;
  },
  publication: () => {
    const def = simple("publication", {
      heads: ["発売日", "書名・誌名", "種類"],
      row: (d) => ({
        year: yearOf(d.release_date),
        data: { kind: str(d.kind), year: yearOf(d.release_date), date: dateKey(d.release_date), title: reading(d) },
        cells: [`<span class="date">${dot(d.release_date)}</span>`, `${link(d.id)}${statusMark(d.id)}`, esc(valueLabel("kind", d.kind))],
      }),
      sorts: BY_DATE,
      dateKey: "date",
      lead: T("写真集や本の一覧です♪", "写真集や書籍の一覧です。"),
    });
    def.filters = [{ key: "kind", label: "種類", options: optionsOf(def.rows, "kind").map(([v]) => [v, valueLabel("kind", v)]) }, yearFilter(def.rows)];
    return def;
  },
  feature: () =>
    simple("feature", {
      heads: ["本・雑誌", "種類"],
      row: (d) => ({ data: { title: titleOf(d) }, cells: [`${link(d.id)}${statusMark(d.id)}`, esc(valueLabel("kind", d.kind))] }),
      lead: T("本や雑誌に載った記事の一覧です♪", "本や雑誌に掲載された記事の一覧です。"),
    }),
  quote: () =>
    simple("quote", {
      heads: ["日付", "発言"],
      row: (d) => ({ year: yearOf(d.date), data: { date: dateKey(d.date), title: str(d.summary) }, cells: [`<span class="date">${dot(str(d.date).replace(/\?$/, ""))}</span>`, link(d.id, str(d.summary))] }),
      sorts: BY_DATE,
      dateKey: "date",
      lead: T("松浦亜弥さんの発言の一覧です♪", "松浦亜弥さんの発言の一覧です。"),
    }),
};

/** 一覧を作る種類（実体のある種類だけ） */
export const listTypes = () => Object.keys(DEFS).filter((t) => all(t).length > 0);
export const listDef = (type: string) => DEFS[type]!();
