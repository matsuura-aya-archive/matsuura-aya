// データ全体の検査（docs/PLAN.md §6.4）。aya validate と CI の validate が使う
import type { z } from "zod";
import { SCHEMAS } from "./entities.ts";
import type { EntityFile, LoadError } from "./load.ts";
import { leaves } from "./paths.ts";
import { CHART_ROWS, chartTableRows, longBracketQuotes, textUnits, verseLikeRuns } from "./rights.ts";
import { DIR_TO_TYPE, MATSUURA_ID, REF_RE, isEntityDir, type EntityType } from "./types.ts";
import { computeStatus, type EntityStatus, type SourceInfo } from "./verification.ts";

export interface Issue {
  level: "error" | "warning";
  file: string;
  path?: string;
  message: string;
}

export interface Dataset {
  entities: EntityFile[];
  byId: Map<string, EntityFile>;
  sources: Map<string, SourceInfo>;
}

export function indexDataset(entities: EntityFile[]): Dataset {
  const byId = new Map<string, EntityFile>();
  const sources = new Map<string, SourceInfo>();
  for (const e of entities) {
    const id = e.data.id;
    if (typeof id !== "string" || byId.has(id)) continue;
    byId.set(id, e);
    if (e.data.type === "source") {
      sources.set(id, { reliability: e.data.reliability as SourceInfo["reliability"], kind: String(e.data.kind) });
    }
  }
  return { entities, byId, sources };
}

/** 松浦本人にだけ書ける項目（docs/PRIVACY-POLICY.md §1） */
export const MATSUURA_ONLY_FIELDS = ["birth_date", "real_name", "birthplace", "schools"] as const;

/** 非公開領域の中身が公開データに混ざっていないか（§6.4） */
const PRIVATE_MARKERS = ["/media/recordings", "matsuura-aya-private", "/tank/recordings"];

const QUOTE_EXCERPT_MAX = 100;

function zodIssues(file: string, error: z.ZodError): Issue[] {
  return error.issues.map((i) => ({
    level: "error" as const,
    file,
    path: i.path.map(String).join("."),
    message: i.message,
  }));
}

function collectRefs(value: unknown, path: string, out: { path: string; ref: string }[]) {
  if (typeof value === "string") {
    if (REF_RE.test(value)) out.push({ path, ref: value });
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => collectRefs(v, `${path}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "id" || k === "redirects" || k === "body") continue;
      collectRefs(v, path ? `${path}.${k}` : k, out);
    }
  }
}

function anchorExists(target: EntityFile, anchor: string): boolean {
  const data = target.data;
  if (data.type === "performance") {
    return ((data.setlist as { order?: number }[] | undefined) ?? []).some((s) => String(s.order) === anchor);
  }
  if (data.type === "release") {
    return ((data.chapters as { disc?: number; no?: number }[] | undefined) ?? []).some((c) => {
      const disc = c.disc ?? 1;
      return (disc === 1 ? String(c.no) : `${disc}.${c.no}`) === anchor;
    });
  }
  return false;
}

export interface ValidationResult {
  issues: Issue[];
  statuses: Map<string, EntityStatus>;
  dataset: Dataset;
}

export function validateDataset(entities: EntityFile[], loadErrors: LoadError[] = []): ValidationResult {
  const issues: Issue[] = loadErrors.map((e) => ({ level: "error", file: e.file, message: e.message }));
  const error = (file: string, message: string, path?: string) => issues.push({ level: "error", file, path, message });
  const warn = (file: string, message: string, path?: string) => issues.push({ level: "warning", file, path, message });

  // ID とファイルの位置、重複
  const seen = new Map<string, string>();
  const redirects = new Map<string, string>();
  for (const e of entities) {
    const m = /^data\/([^/]+)\/([^/]+)\.md$/.exec(e.file);
    if (!m || !isEntityDir(m[1]!)) {
      error(e.file, "data/<種類>/<スラッグ>.md の位置に置く");
      continue;
    }
    const expectedId = `${m[1]}/${m[2]}`;
    if (e.data.id !== expectedId) error(e.file, `id はファイルの位置と同じ ${expectedId} にする`, "id");
    const expectedType = DIR_TO_TYPE[m[1] as keyof typeof DIR_TO_TYPE];
    if (e.data.type !== expectedType) error(e.file, `type は ${expectedType} にする`, "type");
    const id = String(e.data.id);
    const prev = seen.get(id);
    if (prev) error(e.file, `id が ${prev} と重複している`, "id");
    else seen.set(id, e.file);
    for (const r of (e.data.redirects as string[] | undefined) ?? []) redirects.set(r, id);
  }
  for (const [oldId, newId] of redirects) {
    if (seen.has(oldId)) error(seen.get(oldId)!, `この id は ${newId} の redirects にある旧 ID と同じ`, "id");
  }

  const dataset = indexDataset(entities);
  const statuses = new Map<string, EntityStatus>();

  // 読み込めなかったファイルの ID。これを参照する項目では、参照切れと「出典がない」を
  // 1 件の誤りにまとめ、元の誤り（読み込みの誤り）が埋もれないようにする
  const unreadable = new Map<string, string>();
  for (const e of loadErrors) {
    const m = /^data\/([^/]+)\/([^/]+)\.md$/.exec(e.file);
    if (m) unreadable.set(`${m[1]}/${m[2]}`, e.file);
  }

  for (const e of entities) {
    const { file, data } = e;
    const type = data.type as EntityType;
    const schema = SCHEMAS[type];
    if (!schema) {
      error(file, `未知の type: ${String(data.type)}`, "type");
      continue;
    }
    const parsed = schema.safeParse(data);
    if (!parsed.success) issues.push(...zodIssues(file, parsed.error));

    // 参照の整合性
    const refs: { path: string; ref: string }[] = [];
    collectRefs(data, "", refs);
    const brokenRefs = new Set<string>();
    for (const { path, ref } of refs) {
      const [targetId, anchor] = ref.split("#") as [string, string | undefined];
      const target = dataset.byId.get(targetId);
      if (!target && unreadable.has(targetId)) {
        brokenRefs.add(targetId);
      } else if (!target) {
        const moved = redirects.get(targetId);
        error(file, moved ? `${targetId} は ${moved} に改名された` : `参照先がない: ${targetId}`, path);
      } else if (anchor !== undefined && !anchorExists(target, anchor)) {
        error(file, `参照先に #${anchor} の項目がない: ${ref}`, path);
      }
    }
    for (const s of (data.sources as { ref?: string }[] | undefined) ?? []) {
      const target = s?.ref ? dataset.byId.get(s.ref) : undefined;
      if (target && target.data.type !== "source") error(file, `出典ではない実体を sources に書いている: ${s.ref}`, "sources");
      if (!target && s?.ref && unreadable.has(s.ref)) brokenRefs.add(s.ref);
    }
    for (const id of brokenRefs) {
      error(file, `参照先 ${id} が読み込めない（先に ${unreadable.get(id)} の誤りを直す）`);
    }

    // 出典と確認状態。読み込めない出典を参照しているときは、「出典がない」を個別に出さない
    if (type !== "source") {
      const status = computeStatus(data, dataset.sources);
      statuses.set(String(data.id), status);
      for (const d of status.danglingSupports) error(file, `supports のパス ${d.path}（${d.ref}）: ${d.reason}`, "sources");
      for (const c of status.danglingConflicts) error(file, `conflicts の field ${c} に当たる項目がない`, "conflicts");
      if (brokenRefs.size === 0) {
        for (const f of status.fields) {
          if (f.state === "missing") error(file, "出典がない。sources[].supports に書く", f.path);
        }
      }
    }

    // 私生活（docs/PRIVACY-POLICY.md）
    if (type === "person" && data.id !== MATSUURA_ID) {
      for (const k of MATSUURA_ONLY_FIELDS) {
        if (data[k] !== undefined && data[k] !== null) error(file, `${k} は松浦本人にだけ書ける`, k);
      }
    }
    if (type === "milestone" && data.reported_only === true) {
      const text = `${String(data.description ?? "")}\n${String(data.body ?? "")}`;
      if (!/報じ/.test(text)) error(file, "reported_only の事実は「〜と報じられた」の形で書く", "description");
    }

    // 権利（docs/COPYRIGHT-POLICY.md）
    if (type === "quote" && typeof data.excerpt === "string") {
      const excerpt = data.excerpt;
      if ([...excerpt].length > QUOTE_EXCERPT_MAX) error(file, `引用は ${QUOTE_EXCERPT_MAX} 字以下にする`, "excerpt");
      if ([...excerpt].length >= [...String(data.summary ?? "")].length) error(file, "引用は要旨より短くする", "excerpt");
    }

    // 歌詞らしい長文、長いかぎかっこ、チャート表の転載（COPYRIGHT-POLICY §2・§3・§5）
    for (const u of textUnits(data)) {
      for (const n of longBracketQuotes(u.text)) error(file, `かぎかっこの中が ${n} 字ある。引用は 100 字以下にする`, u.path);
      for (const line of verseLikeRuns(u.text)) {
        error(file, `${line} 行目から短い行が続く（歌詞らしい）。歌詞は書かない。一覧なら「- 」の箇条書きにする`, u.path);
      }
      const rows = chartTableRows(u.text);
      if (rows >= CHART_ROWS) error(file, `順位で始まる表の行が ${rows} 行ある（チャート表の転載）。チャートは個別の事実だけを書く`, u.path);
    }

    // 非公開情報の混入
    for (const leaf of leaves(data)) {
      const text = typeof leaf.value === "string" ? leaf.value : JSON.stringify(leaf.value);
      const marker = PRIVATE_MARKERS.find((m) => text.includes(m));
      if (marker) error(file, `非公開領域のパス（${marker}）を書いている`, leaf.text);
    }

    // 名義の表記と、各部分の連結が一致するか
    const credits = [data.artist_credit].filter(Boolean) as { text?: string; parts?: { as?: string; join?: string | null }[] }[];
    for (const c of credits) {
      const joined = (c.parts ?? []).map((p) => `${p.as ?? ""}${p.join ?? ""}`).join("");
      if (c.text && joined && joined !== c.text) warn(file, `名義の表記（${c.text}）と parts の連結（${joined}）が違う`, "artist_credit");
    }

    // 食い違いの採用値が、今の値と同じか
    for (const c of (data.conflicts as { field?: string; adopted?: unknown }[] | undefined) ?? []) {
      if (c.adopted === undefined || !c.field) continue;
      const current = leaves(data).filter((l) => l.text === c.field);
      if (current.length === 1 && JSON.stringify(current[0]!.value) !== JSON.stringify(c.adopted)) {
        warn(file, `conflicts の adopted が、今の値と違う`, c.field);
      }
    }
  }

  return { issues, statuses, dataset };
}
