// 公式の 1 件（アップフロントワークスの個別のページ）から、作品・盤・音源・楽曲・出典を作る。
// 事実は公式（信頼度 A）から取り、MusicBrainz（B）は JAN、長さの照合、ローマ字、外部 ID にだけ使う。
// 既にある実体は上書きしない（MusicBrainz の ID か名前で見つけて、参照するだけ）
import { MATSUURA_ID, SLUG_RE, type EntityFile } from "@aya/schema";
import { fetchJson, type FetchOptions } from "./http.ts";
import { MB_API, mbUrl, releaseGroupReleases, type MbReleaseGroup } from "./musicbrainz.ts";
import { creditHasName, normTitle } from "./universe.ts";
import type { UfwDetail, UfwDisc, UfwTrack } from "./upfront.ts";

// ---- MusicBrainz の盤の詳細

export interface MbTrack {
  position: number;
  title: string;
  lengthMs: number | null;
  recording: string;
  works: { mbid: string; title: string }[];
  /** 音源と楽曲に結ばれた人物（編曲、作詞、作曲など） */
  artists: MbArtistRel[];
}

export interface MbArtistRel {
  role: string;
  mbid: string;
  name: string;
  sortName: string;
  type: string | null;
}

interface RawRel {
  "target-type"?: string;
  type?: string;
  work?: { id: string; title: string; relations?: RawRel[] };
  artist?: { id: string; name: string; "sort-name": string; type?: string | null };
}

function artistRels(rels: RawRel[] | undefined): MbArtistRel[] {
  return (rels ?? [])
    .filter((r) => r["target-type"] === "artist" && r.artist && r.type)
    .map((r) => ({ role: r.type!, mbid: r.artist!.id, name: r.artist!.name, sortName: r.artist!["sort-name"], type: r.artist!.type ?? null }));
}

export interface MbReleaseDetail {
  mbid: string;
  title: string;
  barcode: string | null;
  status: string | null;
  media: { position: number; format: string | null; tracks: MbTrack[] }[];
}

interface RawMbRelease {
  id: string;
  title: string;
  barcode?: string | null;
  status?: string | null;
  media?: {
    position: number;
    format?: string | null;
    tracks?: {
      position: number;
      title: string;
      length?: number | null;
      recording: { id: string; relations?: RawRel[] };
    }[];
  }[];
}

export function parseMbReleaseDetail(raw: RawMbRelease): MbReleaseDetail {
  return {
    mbid: raw.id,
    title: raw.title,
    barcode: raw.barcode || null,
    status: raw.status ?? null,
    media: (raw.media ?? []).map((m) => ({
      position: m.position,
      format: m.format ?? null,
      tracks: (m.tracks ?? []).map((t) => ({
        position: t.position,
        title: t.title,
        lengthMs: t.length ?? null,
        recording: t.recording.id,
        works: (t.recording.relations ?? [])
          .filter((r) => r["target-type"] === "work" && r.work)
          .map((r) => ({ mbid: r.work!.id, title: r.work!.title })),
        artists: [
          ...artistRels(t.recording.relations),
          ...(t.recording.relations ?? []).filter((r) => r["target-type"] === "work" && r.work).flatMap((r) => artistRels(r.work!.relations)),
        ],
      })),
    })),
  };
}

export async function mbReleaseDetail(mbid: string, options: FetchOptions = {}): Promise<MbReleaseDetail> {
  return parseMbReleaseDetail(
    await fetchJson<RawMbRelease>(`${MB_API}/release/${mbid}?inc=recordings+work-rels+recording-level-rels+work-level-rels+artist-rels&fmt=json`, options),
  );
}

// ---- 名前・スラッグ・値の変換

// ヘボン式の音節だけで書ける語（英語の your、love などを除くため）
const SYLLABLE = "(?:sh[aiueo]|ch[aiueo]|ts[u]|j[aiueo]|f[u]|[kgsztdnhbpmr]y?[aiueo]|[yw][aiueo]|[aiueo]|n(?![aiueoy])|([kstpgdbmzc])(?=\\1|ch))";
const HEPBURN_WORD = new RegExp(`^(?:${SYLLABLE})+$`, "i");

// ヘボン式の音節で書けるが、長音ではない語（英語、公式のローマ字）
const KEEP_WORDS = new Set(["house", "mouse", "route", "rouge", "mousse", "matsuura"]);

const collapse = (w: string) => w.replace(/ou/g, "o").replace(/Ou/g, "O").replace(/OU/g, "O").replace(/uu/g, "u").replace(/Uu/g, "U").replace(/UU/g, "U");
const isHepburn = (w: string) => !KEEP_WORDS.has(w.toLowerCase()) && HEPBURN_WORD.test(w.replace(/'/g, ""));

/** ローマ字の長音（ou、uu）を省く。ヘボン式の音節だけで書ける語に限る（docs/STYLE.md §1・§2） */
export function dropLongVowels(latin: string): string {
  // 長音符（ō など）は外す
  const plain = latin.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const parts = plain.split(/([A-Za-z']+)/);
  const words = parts.map((p, i) => (i % 2 === 1 ? p : null));
  return parts
    .map((p, i) => {
      if (i % 2 === 0 || !isHepburn(p)) return p;
      // you は、前後の語がローマ字のときだけ長音とみなす（「Kamu You ni」は縮め、「Click you Link me」は残す）
      if (p.toLowerCase() === "you") {
        const near = [words[i - 2], words[i + 2]].filter((x): x is string => Boolean(x));
        if (!near.some((x) => x.toLowerCase() !== "you" && isHepburn(x))) return p;
      }
      return collapse(p);
    })
    .join("");
}

/** 題名がもともとラテン文字（と記号・数字）だけなら、その題名 */
export function latinOf(title: string): string | null {
  const t = title.normalize("NFKC");
  return /^[\x20-\x7E]+$/.test(t) && /[A-Za-z]/.test(t) ? t : null;
}

/** ラテン文字の題名をスラッグにする（docs/STYLE.md §1） */
export function slugFromLatin(latin: string): string | null {
  const s = dropLongVowels(latin.normalize("NFKC"))
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return SLUG_RE.test(s) ? s : null;
}

/** 「04:38」を「4:38」にする */
export function mss(s: string | null | undefined): string | null {
  const m = /^(\d+):(\d{2})$/.exec(s ?? "");
  return m ? `${Number(m[1])}:${m[2]}` : null;
}

export function mssFromMs(ms: number | null | undefined): string | null {
  if (!ms) return null;
  const sec = Math.round(ms / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

const VERSION_RE = /^(.*?)\s*[(（]([^()（）]+)[)）]\s*$/;

/** トラックの題名から、楽曲の題名と版（Instrumental など）を分ける */
export function splitVersion(title0: string, workTitle?: string | null): { base: string; version: RecordingVersion; label: string | null } {
  // ベスト盤の「曲名【○○セレクト】」の【】は曲名ではないので外す（題名が【】だけのものは残す）
  const title = title0.replace(/\s*【[^】]*】\s*$/, "") || title0;
  // 「曲〜Instrumental〜」の形（〜副題〜は題名の一部のことが多いので、Instrumental だけ）
  const tilde = /^(.*?)\s*[〜～~]\s*(instrumental)\s*[〜～~]\s*$/i.exec(title);
  if (tilde) return { base: tilde[1]!.trim(), version: "instrumental", label: tilde[2]! };
  const m = VERSION_RE.exec(title);
  if (m && (!workTitle || normTitle(m[1]!) === normTitle(workTitle))) {
    const label = m[2]!.trim();
    const version: RecordingVersion = /instrumental|カラオケ|karaoke/i.test(label)
      ? "instrumental"
      : /remix|mix|リミックス/i.test(label)
        ? "remix"
        : /live|ライブ/i.test(label)
          ? "live"
          : /acoustic|アコースティック/i.test(label)
            ? "acoustic"
            : "other";
    // 楽曲の題名と照らせないときは、Instrumental だけを版とみなす（題名の一部の括弧を誤って切らない）
    if (workTitle || version === "instrumental") return { base: m[1]!.trim(), version, label };
  }
  return { base: title, version: "original", label: null };
}

type RecordingVersion = "original" | "remix" | "live" | "acoustic" | "re-recording" | "instrumental" | "other";

const FORMAT: Record<string, string> = { CD: "cd", DVD: "dvd", BD: "blu-ray", "BLU-RAY": "blu-ray", ANALOG: "vinyl", VHS: "vhs" };
const VIDEO_MEDIA = new Set(["DVD", "BD", "BLU-RAY", "VHS"]);

export function releaseFormat(discs: UfwDisc[]): string {
  const set = [...new Set(discs.map((d) => FORMAT[d.media.toUpperCase()] ?? "other"))];
  if (set.length === 1) return set[0]!;
  if (set.length === 2 && set.includes("cd") && set.includes("dvd")) return "cd+dvd";
  if (set.length === 2 && set.includes("cd") && set.includes("blu-ray")) return "cd+blu-ray";
  return "other";
}

export function releaseGroupKind(category: string, mb: MbReleaseGroup | null): string {
  if (/配信/.test(category)) return "digital-single";
  if (/DVD|BD|Blu-?ray|映像/i.test(category)) return "video";
  if (/シングル/.test(category)) return "single";
  if (/アルバム/.test(category)) return mb?.secondaryTypes.includes("Compilation") ? "best" : "album";
  return "other";
}

const CATALOG_RE = /^[A-Z]{2,5}-\d{3,6}[A-Z]?$/;

// ---- 既存の実体の索引

export class Existing {
  readonly byId = new Map<string, EntityFile>();
  private readonly byMb = new Map<string, string>();
  private readonly byName = new Map<string, string[]>();
  private readonly byCatalog = new Map<string, string>();
  /** 松浦がメンバーにいるユニット（data/groups の members）の名前 */
  private readonly unitNames: string[] = [];

  constructor(entities: EntityFile[]) {
    for (const e of entities) this.add(String(e.data.id), e.data);
  }

  add(id: string, data: Record<string, unknown>) {
    this.byId.set(id, { file: `data/${id}.md`, data });
    const dir = id.split("/")[0]!;
    const mb = (data.external_ids as { musicbrainz?: string | null } | undefined)?.musicbrainz;
    if (mb) this.byMb.set(`${dir}:${mb}`, id);
    const names = [(data.name as { ja?: string } | undefined)?.ja, ...((data.aliases as string[] | undefined) ?? [])].filter(Boolean) as string[];
    for (const n of names) {
      const key = `${dir}:${normTitle(n)}`;
      const ids = this.byName.get(key) ?? [];
      if (!ids.includes(id)) this.byName.set(key, [...ids, id]);
    }
    if (typeof data.catalog_number === "string") this.byCatalog.set(data.catalog_number.toUpperCase(), id);
    if (dir === "groups" && ((data.members as { person?: string }[] | undefined) ?? []).some((m) => m.person === MATSUURA_ID)) this.unitNames.push(...names);
  }

  /** 歌唱の名義に松浦か、松浦がメンバーにいるユニットが入っているか（D-053） */
  singsWithMatsuura(singer: string): boolean {
    return singer.includes("松浦亜弥") || this.unitNames.some((n) => creditHasName(singer, n));
  }

  findByMb(dir: string, mbid: string | null | undefined): string | null {
    return mbid ? (this.byMb.get(`${dir}:${mbid}`) ?? null) : null;
  }
  /** 名前（name.ja と aliases）が同じものが 1 つだけなら、その ID */
  findByName(dir: string, name: string): string | null {
    const ids = this.byName.get(`${dir}:${normTitle(name)}`) ?? [];
    return ids.length === 1 ? ids[0]! : null;
  }
  findByCatalog(catalog: string): string | null {
    return this.byCatalog.get(catalog.toUpperCase()) ?? null;
  }
  has(id: string) {
    return this.byId.has(id);
  }
}

// ---- 取り込みの計画

export interface PlannedEntity {
  id: string;
  data: Record<string, unknown>;
}

export interface ImportPlan {
  create: PlannedEntity[];
  reuse: { id: string; why: string }[];
  /** 登録済みの盤で、曲名だけのトラックを音源に差し替えるもの（--works。#160） */
  trackUpdates: { release: string; disc: number | null; no: number; title: string; recording: string }[];
  warnings: string[];
}

export interface ImportInput {
  ufw: UfwDetail;
  /** 公式の盤の品番から引いた MusicBrainz の作品 */
  mbGroup: MbReleaseGroup | null;
  /** 品番ごとの MusicBrainz の盤（ローマ字の疑似盤は含めない） */
  mbReleases: Map<string, MbReleaseDetail>;
  /** ラテン文字の疑似盤（Pseudo-Release）。題名とトラックのローマ字に使う */
  mbLatin: MbReleaseDetail | null;
  existing: Existing;
  today: string;
  /** 一覧（年ごとの JSON）の品番。個別のページに品番がないときに使う */
  listCatalogs?: string[];
  /** 松浦が歌っていなくても、楽曲と音源まで作る曲の題名（公演で歌われた他の歌手の曲。PLAN §5.3、#160） */
  extraWorks?: string[];
}

/** 名前が既存の人物・グループと一致すれば、その ID */
function agentRefByName(existing: Pick<Existing, "findByName">, name: string): string | null {
  if (name === "松浦亜弥") return MATSUURA_ID;
  return existing.findByName("people", name) ?? existing.findByName("groups", name);
}

/** 名義を区切り（･ ・ / with）で分け、名前が登録済みの部分を人物・グループに結ぶ。区切りは join に残す */
export function artistCredit(existing: Pick<Existing, "findByName">, text: string) {
  const whole = agentRefByName(existing, text);
  if (whole) return { text, parts: [{ ref: whole, as: text }] };
  const tokens = text.split(/(･|・|\/|with)/);
  const parts: { ref?: string; as: string; join?: string }[] = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const as = tokens[i]!;
    const join = tokens[i + 1];
    // 分けた部分のどれかが空なら、分けずに全体を 1 つにする
    if (!as) return { text, parts: [{ as: text }] };
    const ref = agentRefByName(existing, as);
    parts.push({ ...(ref ? { ref } : {}), as, ...(join ? { join } : {}) });
  }
  return { text, parts };
}

const CREDIT_ROLE: Record<string, string> = { 作詞: "lyricist", 作曲: "composer", 編曲: "arranger" };
/** MusicBrainz の関係の種類と、クレジットの役割 */
const MB_ROLE: Record<string, string[]> = { lyricist: ["lyricist", "writer"], composer: ["composer", "writer"], arranger: ["arranger", "instrument arranger", "vocal arranger"] };

/** 区切りの後ろの「ラベル:名前」のラベルと、その役割。ラベルは note に残す */
const SUB_ROLE: [RegExp, string][] = [
  [/(ストリングス|ホーン|ブラス|弦|管)アレンジ/, "arranger"],
  [/^日本語詞$|^訳詞$/, "lyricist"],
];

/**
 * 公式の 1 つのクレジットの値（「斎藤悠弥/ホーンアレンジ:竹上良成」「B.Sidran,L.Sidran/日本語詞:音羽志保」）を、
 * 名前ごとに分ける。「ラベル:名前」は、ラベルに合う役割にして note にラベルを残す。分からないラベルは other にする。
 * 「&」は組の名前のことがあるので分けない
 */
export function splitCreditValue(role: string, value: string): { role: string; as: string; note?: string }[] {
  const out: { role: string; as: string; note?: string }[] = [];
  for (const seg of value.split(/\s*[\/／]\s*/)) {
    const m = /^([^:：]+)[:：]\s*(.*)$/.exec(seg);
    const label = m ? m[1]!.normalize("NFKC").trim() : null;
    const names = (m ? m[2]! : seg).split(/\s*[,、]\s*/).map((n) => n.trim()).filter(Boolean);
    const sub = label ? (SUB_ROLE.find(([re]) => re.test(label))?.[1] ?? "other") : role;
    for (const as of names) out.push(label ? { role: sub, as, note: label } : { role, as });
  }
  return out;
}

/** 人物のローマ字。名前がラテン文字ならそのまま（外国の人物など）、そうでなければ並び名（Family, Given）を日本語の順にする */
export function romajiOfArtist(name: string, sortName: string): string {
  return latinOf(name) ?? romajiFromSortName(sortName);
}

/** MusicBrainz の並び名（Family, Given）を、日本語の順のローマ字にする */
export function romajiFromSortName(sortName: string): string {
  const [family, given] = sortName.split(/,\s*/);
  return dropLongVowels(given ? `${family} ${given}` : family!);
}

const singer = (t: UfwTrack) => t.credits.find((c) => c.label === "歌")?.value ?? null;

/** 値のある項目だけを supports に並べる */
function supportsOf(data: Record<string, unknown>, keys: string[]): string[] {
  return keys.filter((k) => {
    const v = data[k];
    return v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0);
  });
}

/**
 * 同名の別の実体と ID が重なるとき、区別子を付けた空いている ID（STYLE §1）。
 * 発売の年（`-2003`）を付け、それでも重なれば品番（楽曲は品番とトラックの番号）を付ける
 */
export function freeId(existing: Pick<Existing, "has">, id: string, date: string | null, catalog: string): string {
  if (!existing.has(id)) return id;
  const year = date?.slice(0, 4);
  if (year && !existing.has(`${id}-${year}`)) return `${id}-${year}`;
  return `${id}-${catalog.toLowerCase()}`;
}

export function planRelease(input: ImportInput): ImportPlan {
  const { ufw, mbGroup, mbReleases, mbLatin, existing, today } = input;
  const extraWorks = new Set((input.extraWorks ?? []).map(normTitle));
  const plan: ImportPlan = { create: [], reuse: [], trackUpdates: [], warnings: [] };
  const planned = new Map<string, PlannedEntity>();
  const put = (id: string, data: Record<string, unknown>) => {
    const e = { id, data: { id, ...data, updated: today } };
    planned.set(id, e);
    plan.create.push(e);
    existing.add(id, e.data);
  };

  // 品番は、ディスクの見出し → ページ上部 → 一覧の順に探す
  const fallback = [...ufw.headCatalogs, ...(input.listCatalogs ?? [])].filter((c) => CATALOG_RE.test(c));
  const catalogs = ufw.editions.map(
    (e, i) => e.discs.find((d) => CATALOG_RE.test(d.catalog))?.catalog ?? (ufw.editions.length === 1 ? fallback[0] : fallback[i]) ?? null,
  );
  const mainCatalog = catalogs.find(Boolean);
  if (!mainCatalog) throw new Error(`品番が読めない: ${ufw.url}`);

  // 出典
  const ufwSource = `sources/up-front-works-${mainCatalog.toLowerCase()}`;
  if (!existing.has(ufwSource))
    put(ufwSource, {
      type: "source",
      title: `UP-FRONT WORKS: ${ufw.title}（${mainCatalog}）`,
      kind: "web",
      reliability: "A",
      url: ufw.url,
      wayback: null,
      private_copy: false,
      publisher: "アップフロントワークス",
      published: null,
      accessed: today,
      locator: "収録内容（作詞・作曲等の情報を表示）",
    });
  const mbSourceOf = (catalog: string, mb: MbReleaseDetail) => {
    const id = `sources/musicbrainz-release-${catalog.toLowerCase()}`;
    if (!existing.has(id))
      put(id, {
        type: "source",
        title: `MusicBrainz: ${mb.title}（${catalog}）`,
        kind: "import",
        reliability: "B",
        url: mbUrl("release", mb.mbid),
        wayback: null,
        private_copy: false,
        publisher: "MusicBrainz",
        published: null,
        accessed: today,
        locator: null,
      });
    return id;
  };

  // クレジット。人物が未登録なら、MusicBrainz の同じ名前の人物から作る（D-028）
  const credits = (track: UfwTrack, mbTrack: MbTrack | null, roles: string[]) => {
    const out: Record<string, unknown>[] = [];
    for (const c of track.credits) {
      const baseRole = CREDIT_ROLE[c.label];
      if (!baseRole || !roles.includes(baseRole)) continue;
      for (const part of splitCreditValue(baseRole, c.value)) out.push(creditOf(part, mbTrack));
    }
    return out;
  };
  const creditOf = (part: { role: string; as: string; note?: string }, mbTrack: MbTrack | null): Record<string, unknown> => {
    {
      const role = part.role;
      const c = { value: part.as };
      const mbArtist =
        mbTrack?.artists.find((a) => (MB_ROLE[role] ?? []).includes(a.role) && a.type !== "Group" && normTitle(a.name) === normTitle(c.value)) ?? null;
      let ref = existing.findByMb("people", mbArtist?.mbid) ?? existing.findByName("people", c.value);
      if (!ref && mbArtist) {
        const romaji = romajiOfArtist(mbArtist.name, mbArtist.sortName);
        const slug = slugFromLatin(romaji);
        const id = slug ? `people/${slug}` : null;
        if (id && !existing.has(id)) {
          const data: Record<string, unknown> = {
            type: "person",
            name: { ja: c.value, kana: null, romaji, en: null },
            external_ids: { musicbrainz: mbArtist.mbid },
          };
          data.sources = [{ ref: ufwSource, supports: ["name"] }];
          put(id, data);
          ref = id;
        } else if (id) plan.warnings.push(`人物の ID が別の人物と重なる: ${id}（${c.value}）`);
      }
      return { role, ...(ref ? { ref } : {}), as: c.value, ...(part.note ? { note: part.note } : {}) };
    }
  };

  // 作品
  const groupLatin = mbLatin ? dropLongVowels(mbLatin.title) : latinOf(ufw.title);
  let groupId =
    existing.findByMb("release-groups", mbGroup?.mbid) ??
    existing.findByName("release-groups", ufw.title) ??
    (mbGroup ? existing.findByName("release-groups", mbGroup.title) : null);
  if (groupId) plan.reuse.push({ id: groupId, why: "作品は登録済み" });
  else {
    // ローマ字がなければ品番を ID にする（D-026）
    const slug = (groupLatin ? slugFromLatin(groupLatin) : null) ?? mainCatalog.toLowerCase();
    groupId = freeId(existing, `release-groups/${slug}`, ufw.date, mainCatalog);
    if (groupId !== `release-groups/${slug}`) plan.warnings.push(`作品の ID が別の作品と重なるので、区別子を付けた: ${groupId}（${ufw.title}）`);
    const dates = ufw.editions.length > 0 && ufw.date ? [ufw.date] : [];
    const data: Record<string, unknown> = {
      type: "release-group",
      name: { ja: ufw.title, kana: null, romaji: groupLatin, en: null },
      external_ids: mbGroup ? { musicbrainz: mbGroup.mbid } : null,
      kind: releaseGroupKind(ufw.category, mbGroup),
      artist_credit: artistCredit(existing, ufw.artist),
      first_release_date: dates.sort()[0] ?? null,
    };
    data.sources = [{ ref: ufwSource, supports: supportsOf(data, ["name", "kind", "artist_credit", "first_release_date"]) }];
    put(groupId, data);
  }

  // 音源と楽曲（盤ごとに作るが、同じ音源・楽曲は 1 つにまとめる）
  const recordingFor = (track: UfwTrack, mbTrack: MbTrack | null, latinTitle0: string | null, mbSource: string | null, fallbackSlug: string): string | null => {
    const work = mbTrack?.works[0] ?? null;
    // MusicBrainz に楽曲がなくても、括弧の前が登録済み（この取り込みで作ったものを含む）の楽曲の題名なら、その版とみなす
    const head = VERSION_RE.exec(track.title.replace(/\s*【[^】]*】\s*$/, ""))?.[1]?.trim();
    const knownTitle = work?.title ?? (head && existing.findByName("works", head) ? head : null);
    const { base, version, label } = splitVersion(track.title, knownTitle);
    const latinTitle = latinTitle0 ?? latinOf(track.title);
    const latinBase = latinTitle ? dropLongVowels(splitVersion(latinTitle).base) : null;

    // 楽曲
    let workId = existing.findByMb("works", work?.mbid) ?? existing.findByName("works", base);
    if (workId && !planned.has(workId) && !plan.reuse.some((r) => r.id === workId)) plan.reuse.push({ id: workId, why: `楽曲「${base}」は登録済み` });
    if (!workId) {
      // ローマ字がなければ、品番とトラックの番号を ID にする（D-026）
      const slug = (latinBase ? slugFromLatin(latinBase) : null) ?? fallbackSlug;
      workId = freeId(existing, `works/${slug}`, ufw.date, fallbackSlug);
      if (workId !== `works/${slug}`) plan.warnings.push(`楽曲の ID が別の楽曲と重なるので、区別子を付けた: ${workId}（${base}）`);
      const data: Record<string, unknown> = {
        type: "work",
        name: { ja: base, kana: null, romaji: latinBase, en: null },
        external_ids: work ? { musicbrainz: work.mbid } : null,
        credits: credits(track, mbTrack, ["lyricist", "composer"]),
      };
      data.sources = [{ ref: ufwSource, supports: supportsOf(data, ["name", "credits"]) }];
      put(workId, data);
    }

    // 音源
    let recId = existing.findByMb("recordings", mbTrack?.recording);
    if (!recId) {
      const candidate = `${workId.replace(/^works\//, "recordings/")}${version === "original" ? "" : `-${slugFromLatin(label ?? version) ?? version}`}`;
      // MusicBrainz の ID がなく、同じ ID の音源が既にあれば、それを使う（同じ曲の同じ版）
      let distinct = false;
      if (existing.has(candidate)) {
        const ext = (existing.byId.get(candidate)!.data.external_ids as { musicbrainz?: string } | undefined)?.musicbrainz;
        if (!ext || !mbTrack) recId = candidate;
        else distinct = true;
      }
      if (!recId) {
        // 同じ曲の別の録音で、公式に版の表記がないもの。ID は「曲＋作品」、版は other（D-027）
        recId = distinct ? `${candidate}-${groupId!.replace(/^release-groups\//, "")}` : candidate;
        if (existing.has(recId)) {
          plan.warnings.push(`音源の ID が重なる: ${recId}（${track.title}）`);
          return null;
        }
        const duration = mss(track.duration);
        const mbDuration = mssFromMs(mbTrack?.lengthMs);
        const sing = singer(track);
        const data: Record<string, unknown> = {
          type: "recording",
          name: { ja: track.title, kana: null, romaji: latinTitle ? dropLongVowels(latinTitle) : null, en: null },
          external_ids: mbTrack ? { musicbrainz: mbTrack.recording } : null,
          work: workId,
          version: distinct && version === "original" ? "other" : version,
          version_label: label,
          duration,
          artist_credit: sing ? artistCredit(existing, sing) : null,
          credits: credits(track, mbTrack, ["arranger"]),
        };
        if (!data.artist_credit) {
          plan.warnings.push(`歌の表記がない（音源の名義を書けない）: ${track.title}`);
          return null;
        }
        const sources: Record<string, unknown>[] = [
          { ref: ufwSource, supports: supportsOf(data, ["name", "work", "version", "version_label", "duration", "artist_credit", "credits"]) },
        ];
        if (distinct && version === "original") {
          if (!mbSource) {
            plan.warnings.push(`別の録音の根拠（MusicBrainz）がない: ${track.title}`);
            return null;
          }
          (sources[0]!.supports as string[]).splice((sources[0]!.supports as string[]).indexOf("version"), 1);
        }
        if (mbSource && (mbDuration || distinct)) {
          sources.push({ ref: mbSource, supports: [...(distinct && version === "original" ? ["version"] : []), ...(mbDuration ? ["duration"] : [])] });
          if (duration && mbDuration !== duration)
            data.conflicts = [
              {
                field: "duration",
                values: [
                  { value: duration, sources: [ufwSource] },
                  { value: mbDuration, sources: [mbSource] },
                ],
                adopted: duration,
                reason: "公式（信頼度 A）の表記を採る",
              },
            ];
        }
        data.sources = sources;
        put(recId, data);
      }
    } else if (!planned.has(recId)) plan.reuse.push({ id: recId, why: `音源「${track.title}」は登録済み` });
    return recId;
  };

  // 盤（版ごとに 1 つ）
  ufw.editions.forEach((edition, i) => {
    const catalog = catalogs[i];
    if (!catalog) {
      plan.warnings.push(`版「${edition.name ?? ""}」の品番が読めない`);
      return;
    }
    const releaseId = existing.findByCatalog(catalog) ?? `releases/${catalog.toLowerCase()}`;
    const mb = mbReleases.get(catalog.toUpperCase()) ?? null;
    const audio = edition.discs.filter((d) => !VIDEO_MEDIA.has(d.media.toUpperCase()));
    const video = edition.discs.filter((d) => VIDEO_MEDIA.has(d.media.toUpperCase()));
    const multiDisc = edition.discs.length > 1;
    if (existing.has(releaseId)) {
      plan.reuse.push({ id: releaseId, why: `盤 ${catalog} は登録済み` });
      // --works の曲が曲名だけのトラックなら、楽曲と音源を作ってトラックを差し替える
      if (extraWorks.size === 0) return;
      const current = (existing.byId.get(releaseId)!.data.tracks as { disc?: number | null; no: number; title?: string }[] | undefined) ?? [];
      const mbSource = mb ? mbSourceOf(catalog, mb) : null;
      edition.discs.forEach((disc, di) => {
        if (!audio.includes(disc)) return;
        const discNo = di + 1;
        const mbMedium = mb?.media.filter((m) => !/DVD|Blu-ray|VHS/i.test(m.format ?? ""))[audio.indexOf(disc)] ?? null;
        const latinMedium = mbLatin?.media.filter((m) => !/DVD|Blu-ray|VHS/i.test(m.format ?? ""))[audio.indexOf(disc)] ?? null;
        for (const t of disc.groups.flatMap((g) => g.tracks)) {
          if (!extraWorks.has(normTitle(t.title))) continue;
          const cur = current.find((c) => c.no === t.no && (c.disc ?? 1) === (multiDisc ? discNo : 1));
          if (!cur?.title) continue;
          let mbTrack = mbMedium?.tracks.find((x) => x.position === t.no) ?? null;
          if (mbTrack && !mbTrack.works.length && normTitle(mbTrack.title) !== normTitle(t.title)) mbTrack = null;
          const latinTitle = latinMedium?.tracks.find((x) => x.position === t.no)?.title ?? null;
          const rec = recordingFor(t, mbTrack, latinTitle, mbSource, `${catalog.toLowerCase()}-${multiDisc ? `${discNo}-` : ""}${t.no}`);
          if (rec) plan.trackUpdates.push({ release: releaseId, disc: multiDisc ? discNo : null, no: t.no, title: t.title, recording: rec });
        }
      });
      return;
    }
    if (!mb) plan.warnings.push(`MusicBrainz に盤 ${catalog} がない（JAN・長さの照合なし）`);
    const mbSource = mb ? mbSourceOf(catalog, mb) : null;

    const tracks: Record<string, unknown>[] = [];
    const chapters: Record<string, unknown>[] = [];
    edition.discs.forEach((disc, di) => {
      const discNo = di + 1;
      const tracksOfDisc = disc.groups.flatMap((g) => g.tracks);
      if (audio.includes(disc)) {
        // 公式のディスクと MusicBrainz の媒体は、音のディスクの順で対応させる
        const ai = audio.indexOf(disc);
        const mbMedium = mb?.media.filter((m) => !/DVD|Blu-ray|VHS/i.test(m.format ?? ""))[ai] ?? null;
        const latinMedium = mbLatin?.media.filter((m) => !/DVD|Blu-ray|VHS/i.test(m.format ?? ""))[ai] ?? null;
        for (const t of tracksOfDisc) {
          let mbTrack = mbMedium?.tracks.find((x) => x.position === t.no) ?? null;
          if (mbTrack && !mbTrack.works.length && normTitle(mbTrack.title) !== normTitle(t.title)) mbTrack = null;
          const latinTitle = latinMedium?.tracks.find((x) => x.position === t.no)?.title ?? null;
          // 松浦が歌っていない曲は、トラックの曲名だけにする（docs/PLAN.md §5.3）。松浦がいるユニットの曲は松浦の曲と同じに扱う（D-053）
          const sing = singer(t);
          const fallbackSlug = `${catalog.toLowerCase()}-${multiDisc ? `${discNo}-` : ""}${t.no}`;
          const wanted = !sing || existing.singsWithMatsuura(sing) || extraWorks.has(normTitle(t.title));
          const rec = wanted ? recordingFor(t, mbTrack, latinTitle, mbSource, fallbackSlug) : null;
          const base = multiDisc ? { disc: discNo, no: t.no } : { no: t.no };
          tracks.push(rec ? { ...base, recording: rec } : { ...base, title: t.title });
        }
      } else {
        // 付属の映像のディスクなどで、公式のページに章の番号がないことがある（青春！LOVEランチの初回生産限定盤）。ページの順に番号を振る
        const unnumbered = tracksOfDisc.some((t) => !(t.no > 0));
        if (unnumbered) plan.warnings.push(`盤 ${catalog} の映像のディスクは、公式のページに章の番号がないので、ページの順に番号を振った`);
        for (const [i, t0] of tracksOfDisc.entries()) {
          const t = unnumbered ? { ...t0, no: i + 1 } : t0;
          const base = multiDisc ? { disc: discNo, no: t.no } : { no: t.no };
          // 公式のページで題名が空の章がある（歌ドキッ！ Vol.9 など）。題名を作らずに飛ばす
          if (!t.title.trim()) {
            plan.warnings.push(`盤 ${catalog} の ${t.no} 番目の章は、公式のページに題名がないので書かなかった`);
            continue;
          }
          chapters.push({ ...base, title: t.title, ...(mss(t.duration) ? { duration: mss(t.duration) } : {}) });
        }
      }
    });
    if (video.length > 0 && audio.length > 0) plan.warnings.push(`盤 ${catalog} の映像のディスクは章として記録した（公演との対応は手で付ける）`);

    const price = edition.priceExTax ?? (ufw.editions.length === 1 ? ufw.priceExTax : null);
    const labelId = ufw.label ? existing.findByName("organizations", ufw.label) : null;
    if (ufw.label && !labelId) plan.warnings.push(`レーベル「${ufw.label}」の組織が未登録（label を空にした）`);
    const data: Record<string, unknown> = {
      type: "release",
      name: { ja: ufw.title, kana: null, romaji: groupLatin, en: null },
      external_ids: mb ? { musicbrainz: mb.mbid } : null,
      release_group: groupId,
      edition: edition.name,
      format: releaseFormat(edition.discs),
      catalog_number: catalog,
      jan: mb?.barcode && /^\d{8}(\d{5})?$/.test(mb.barcode) ? mb.barcode : null,
      release_date: ufw.date,
      price: price ? { yen: price, tax: "excluded" } : null,
      label: labelId,
      tracks: tracks.length ? tracks : undefined,
      chapters: chapters.length ? chapters : undefined,
    };
    const sources: Record<string, unknown>[] = [
      {
        ref: ufwSource,
        supports: supportsOf(data, ["name", "release_group", "edition", "format", "catalog_number", "release_date", "price", "label", "tracks", "chapters"]),
      },
    ];
    if (mbSource) sources.push({ ref: mbSource, supports: supportsOf(data, ["jan", "catalog_number"]) });
    data.sources = sources;
    put(releaseId, data);
  });

  return plan;
}

/** 品番から MusicBrainz の作品と盤を引く。作品の一覧はキャッシュされたものを使う */
export async function mbForCatalogs(
  groups: MbReleaseGroup[],
  catalogs: string[],
  options: FetchOptions = {},
): Promise<{ group: MbReleaseGroup | null; releases: Map<string, MbReleaseDetail>; latin: MbReleaseDetail | null }> {
  const wanted = new Set(catalogs.map((c) => c.toUpperCase()));
  for (const g of groups) {
    const rels = await releaseGroupReleases(g.mbid, options);
    const hit = rels.filter((r) => r.catalogNumbers.some((c) => wanted.has(c.toUpperCase())));
    if (hit.length === 0) continue;
    const releases = new Map<string, MbReleaseDetail>();
    let latin: MbReleaseDetail | null = null;
    // 疑似盤は元の盤と同じ品番を持つことがあるので、状態で分ける
    for (const r of [...hit, ...rels.filter((x) => !hit.includes(x))]) {
      if (!hit.includes(r) && latin) break;
      const detail = await mbReleaseDetail(r.mbid, options);
      if (detail.status === "Pseudo-Release") {
        latin ??= detail;
        continue;
      }
      for (const c of r.catalogNumbers) if (wanted.has(c.toUpperCase()) && !releases.has(c.toUpperCase())) releases.set(c.toUpperCase(), detail);
    }
    return { group: g, releases, latin };
  }
  return { group: null, releases: new Map(), latin: null };
}

/**
 * 登録済みの盤のファイルで、曲名だけのトラック（`{ no: N, title: … }`）を音源に差し替える（--works。#160）。
 * 当たる行がなければ null
 */
export function applyTrackUpdate(text: string, u: { disc: number | null; no: number; recording: string }, today: string): string | null {
  const head = u.disc ? `disc: ${u.disc}, no: ${u.no}, ` : `no: ${u.no}, `;
  const lines = text.split("\n");
  const i = lines.findIndex((l) => /^\s*- \{ /.test(l) && l.includes(`{ ${head}title: `));
  if (i < 0) return null;
  lines[i] = lines[i]!.replace(/title: (?:"[^"]*"|[^,}]*?)(?=,| \})/, `recording: ${u.recording}`);
  return lines.join("\n").replace(/^updated: .*$/m, `updated: ${today}`);
}
