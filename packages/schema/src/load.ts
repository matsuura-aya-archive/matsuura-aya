// data/ の Markdown を読む
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parseDocument } from "yaml";

export interface EntityFile {
  /** リポジトリのルートからのパス（区切りは /） */
  file: string;
  /** frontmatter に、本文を `body` として足したもの */
  data: Record<string, unknown>;
}

export interface LoadError {
  file: string;
  message: string;
}

/** YAML が数値として読んでしまう年だけの日付（`2003`）を、文字列に戻すフィールド */
const DATE_KEYS = new Set([
  "date",
  "from",
  "to",
  "recorded",
  "release_date",
  "first_release_date",
  "birth_date",
  "published",
  "as_of",
]);

function normalizeDates(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeDates);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        DATE_KEYS.has(k) && typeof v === "number" && Number.isInteger(v) ? String(v) : normalizeDates(v),
      ]),
    );
  }
  return value;
}

export function parseEntityText(text: string): { data: Record<string, unknown> } | { error: string } {
  const normalized = text.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return { error: "先頭に frontmatter（--- で囲んだ YAML）がない" };
  const end = normalized.indexOf("\n---", 3);
  if (end < 0) return { error: "frontmatter の終わり（---）がない" };
  const after = normalized.slice(end + 4);
  if (after !== "" && !after.startsWith("\n")) return { error: "frontmatter の終わりの --- の後に文字がある" };
  const doc = parseDocument(normalized.slice(4, end + 1), { uniqueKeys: true });
  if (doc.errors.length > 0) return { error: `YAML の誤り: ${doc.errors[0]!.message}` };
  const raw = doc.toJS();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { error: "frontmatter がオブジェクトでない" };
  if ("body" in raw) return { error: "frontmatter に body は書けない（本文は --- の後に書く）" };
  const data = normalizeDates(raw) as Record<string, unknown>;
  const body = after.replace(/^\n/, "").trim();
  if (body) data.body = body;
  return { data };
}

function walkMarkdown(dir: string, out: string[]) {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names.sort()) {
    if (name.startsWith(".")) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walkMarkdown(full, out);
    else if (name.endsWith(".md") && name !== "CLAUDE.md" && name !== "README.md") out.push(full);
  }
}

/** `root`（リポジトリのルート）の data/ を読む */
export function loadDataset(root: string): { entities: EntityFile[]; errors: LoadError[] } {
  const files: string[] = [];
  walkMarkdown(join(root, "data"), files);
  const entities: EntityFile[] = [];
  const errors: LoadError[] = [];
  for (const full of files) {
    const file = relative(root, full).split(sep).join("/");
    const result = parseEntityText(readFileSync(full, "utf8"));
    if ("error" in result) errors.push({ file, message: result.error });
    else entities.push({ file, data: result.data });
  }
  return { entities, errors };
}
