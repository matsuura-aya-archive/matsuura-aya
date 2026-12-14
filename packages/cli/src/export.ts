// aya export（ADR 0008 §1）。data/ から MCP サーバと月次の Release が読む SQLite と JSON を作る
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { matsuuraSongUses, type EntityStatus, type SongUse, type ValidationResult } from "@aya/schema";
import { entityDate, entityLabel } from "./folder-index.ts";

export interface ExportedEntity {
  id: string;
  type: string;
  name: string;
  date: string | null;
  /** 確認状態（packages/schema の computeStatus の結果。ここで計算し直さない） */
  state: string | null;
  physical: boolean;
  file: string;
  /** frontmatter（本文の body を除く） */
  data: Record<string, unknown>;
  body: string | null;
  fields: { path: string; state: string; supports: string[]; physical: boolean; resolved_conflict: string | null }[];
}

export interface Ref {
  src: string;
  path: string;
  dst: string;
}

export interface ExportResult {
  meta: { commit: string | null; created: string; entities: number; refs: number; counts: Record<string, number> };
  entities: ExportedEntity[];
  refs: Ref[];
  /** 松浦が楽曲を歌った記録（packages/schema の matsuuraSongUses。曲ごとの集計に使う） */
  songUses: SongUse[];
}

/** frontmatter の値のうち、存在する実体の ID を指す文字列を、項目のパスと組にして拾う */
export function collectRefs(id: string, data: Record<string, unknown>, ids: ReadonlySet<string>): Ref[] {
  const out: Ref[] = [];
  const walk = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if (value !== id && ids.has(value)) out.push({ src: id, path, dst: value });
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}[${i}]`));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  for (const [k, v] of Object.entries(data)) {
    if (k === "id" || k === "body") continue;
    walk(v, k);
  }
  return out;
}

/** frontmatter の文字列を、全文検索用に 1 つの文章へつなげる（ID と URL は除く） */
export function searchText(data: Record<string, unknown>, ids: ReadonlySet<string>): string {
  const parts: string[] = [];
  const walk = (value: unknown, key: string) => {
    if (typeof value === "string") {
      if (ids.has(value) || /^https?:\/\//.test(value) || key === "updated") return;
      parts.push(value);
    } else if (Array.isArray(value)) value.forEach((v) => walk(v, key));
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k);
  };
  for (const [k, v] of Object.entries(data)) {
    if (k === "id" || k === "type" || k === "sources" || k === "body") continue;
    walk(v, k);
  }
  if (typeof data.body === "string") parts.push(data.body);
  return parts.join("\n");
}

function gitCommit(root: string): string | null {
  try {
    return execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export function buildExport(root: string, result: ValidationResult, now = new Date()): ExportResult {
  const { dataset, statuses } = result;
  const ids = new Set(dataset.byId.keys());
  const entities: ExportedEntity[] = [];
  const refs: Ref[] = [];
  const counts: Record<string, number> = {};
  for (const [id, e] of [...dataset.byId].sort(([a], [b]) => a.localeCompare(b))) {
    const { body, ...data } = e.data;
    const status: EntityStatus | undefined = statuses.get(id);
    const type = String(data.type);
    counts[type] = (counts[type] ?? 0) + 1;
    entities.push({
      id,
      type,
      name: entityLabel(e.data, dataset.byId),
      date: entityDate(e.data) ?? null,
      state: status?.state ?? null,
      physical: status?.physical ?? false,
      file: e.file,
      data,
      body: typeof body === "string" ? body : null,
      fields: (status?.fields ?? []).map((f) => ({
        path: f.path,
        state: f.state,
        supports: f.supports.map((s) => s.ref),
        physical: f.physical,
        resolved_conflict: f.resolvedConflict,
      })),
    });
    refs.push(...collectRefs(id, e.data, ids));
  }
  return {
    meta: { commit: gitCommit(root), created: now.toISOString(), entities: entities.length, refs: refs.length, counts },
    entities,
    refs,
    songUses: matsuuraSongUses(dataset.entities),
  };
}

const SCHEMA_SQL = `
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE entities (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  date TEXT,
  state TEXT,
  physical INTEGER NOT NULL,
  data TEXT NOT NULL,
  body TEXT,
  file TEXT NOT NULL
);
CREATE INDEX entities_type ON entities (type, date);
CREATE TABLE fields (
  id TEXT NOT NULL REFERENCES entities (id),
  -- 実体の中の順番。パス（credits[arranger] など）は同じ役割が複数あると重なる
  ord INTEGER NOT NULL,
  path TEXT NOT NULL,
  state TEXT NOT NULL,
  supports TEXT NOT NULL,
  physical INTEGER NOT NULL,
  resolved_conflict TEXT,
  PRIMARY KEY (id, ord)
);
CREATE INDEX fields_state ON fields (state);
CREATE INDEX fields_path ON fields (id, path);
CREATE TABLE refs (src TEXT NOT NULL, path TEXT NOT NULL, dst TEXT NOT NULL);
CREATE INDEX refs_src ON refs (src);
CREATE INDEX refs_dst ON refs (dst);
CREATE TABLE song_uses (work TEXT NOT NULL, via TEXT NOT NULL, ref TEXT NOT NULL, path TEXT, date TEXT);
CREATE INDEX song_uses_work ON song_uses (work, via);
CREATE VIRTUAL TABLE entities_fts USING fts5 (id UNINDEXED, name, text, tokenize = 'trigram');
`;

export function writeSqlite(file: string, ex: ExportResult, ids: ReadonlySet<string>): void {
  rmSync(file, { force: true });
  const db = new DatabaseSync(file);
  try {
    db.exec(SCHEMA_SQL);
    db.exec("BEGIN");
    const meta = db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)");
    meta.run("commit", ex.meta.commit ?? "");
    meta.run("created", ex.meta.created);
    meta.run("entities", String(ex.meta.entities));
    meta.run("refs", String(ex.meta.refs));
    meta.run("counts", JSON.stringify(ex.meta.counts));
    const ent = db.prepare(
      "INSERT INTO entities (id, type, name, date, state, physical, data, body, file) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    const fld = db.prepare(
      "INSERT INTO fields (id, ord, path, state, supports, physical, resolved_conflict) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    const fts = db.prepare("INSERT INTO entities_fts (id, name, text) VALUES (?, ?, ?)");
    for (const e of ex.entities) {
      ent.run(e.id, e.type, e.name, e.date, e.state, e.physical ? 1 : 0, JSON.stringify(e.data), e.body, e.file);
      for (const [i, f] of e.fields.entries()) {
        fld.run(e.id, i, f.path, f.state, JSON.stringify(f.supports), f.physical ? 1 : 0, f.resolved_conflict);
      }
      fts.run(e.id, e.name, searchText({ ...e.data, body: e.body ?? undefined }, ids));
    }
    const ref = db.prepare("INSERT INTO refs (src, path, dst) VALUES (?, ?, ?)");
    for (const r of ex.refs) ref.run(r.src, r.path, r.dst);
    const use = db.prepare("INSERT INTO song_uses (work, via, ref, path, date) VALUES (?, ?, ?, ?, ?)");
    for (const u of ex.songUses) use.run(u.work, u.via, u.ref, u.path, u.date);
    db.exec("COMMIT");
    db.exec("VACUUM");
  } finally {
    db.close();
  }
}

export function writeExport(root: string, outDir: string, result: ValidationResult): ExportResult {
  const ex = buildExport(root, result);
  mkdirSync(outDir, { recursive: true });
  // 一時ファイルに書いてから置き換える（読んでいる MCP サーバが書きかけのファイルを開かないように）
  const sqlite = join(outDir, "aya.sqlite");
  writeSqlite(`${sqlite}.tmp`, ex, new Set(result.dataset.byId.keys()));
  renameSync(`${sqlite}.tmp`, sqlite);
  const json = join(outDir, "aya.json");
  writeFileSync(`${json}.tmp`, JSON.stringify({ meta: ex.meta, entities: ex.entities }) + "\n");
  renameSync(`${json}.tmp`, json);
  return ex;
}
