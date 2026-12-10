// レビュー判定（docs/adr/0006）。PR の変更を「自動」と「要確認」に分ける
// CI では、マージ先（main）のコードで、PR を取り出したフォルダを判定する
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  MATSUURA_ONLY_FIELDS,
  computeStatus,
  isEntityDir,
  leaves,
  loadDataset,
  parseEntityText,
  requiredLeaves,
  validateDataset,
  type EntityStatus,
} from "@aya/schema";
import { INDEX_FILE, buildFolderIndexes } from "./folder-index.ts";

export type ReasonCode =
  | "non-data"
  | "workflow"
  | "stale-index"
  | "deleted"
  | "removed-field"
  | "unverified"
  | "conflict"
  | "privacy"
  | "new-type"
  | "d-source"
  | "source-changed"
  | "invalid"
  | "sweep-branch"
  | "forced";

export interface Reason {
  code: ReasonCode;
  file?: string;
  path?: string;
  message: string;
}

export interface Classification {
  decision: "auto" | "review";
  base: string;
  reasons: Reason[];
}

export interface ClassifyOptions {
  root: string;
  base: string;
  branch?: string;
  /** 抜き取り検査の誤り率が基準を超えている間（§10.10） */
  forceReview?: boolean;
}

function git(root: string, args: string[]): string {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function changedFiles(root: string, mergeBase: string): { status: string; file: string }[] {
  const out: { status: string; file: string }[] = [];
  for (const line of git(root, ["diff", "--name-status", "--no-renames", mergeBase]).split("\n")) {
    if (!line) continue;
    const [status, file] = line.split("\t") as [string, string];
    out.push({ status: status[0]!, file });
  }
  for (const file of git(root, ["ls-files", "--others", "--exclude-standard"]).split("\n")) {
    if (file) out.push({ status: "A", file });
  }
  return out;
}

function readAt(root: string, rev: string, file: string): Record<string, unknown> | null {
  try {
    const r = parseEntityText(git(root, ["show", `${rev}:${file}`]));
    return "data" in r ? r.data : null;
  } catch {
    return null;
  }
}

const PRIVACY_TOP: ReadonlySet<string> = new Set(MATSUURA_ONLY_FIELDS);

function isPrivacy(data: Record<string, unknown>, path: string): boolean {
  if (data.type === "milestone" && (data.kind === "personal" || data.reported_only === true)) return true;
  if (data.type === "person") return PRIVACY_TOP.has(path.split(/[.[]/)[0]!);
  return false;
}

export function classify(options: ClassifyOptions): Classification {
  const { root } = options;
  const base = git(root, ["merge-base", options.base, "HEAD"]).trim();
  const reasons: Reason[] = [];
  const add = (r: Reason) => reasons.push(r);

  if (options.forceReview) add({ code: "forced", message: "抜き取り検査の誤り率が基準を超えている間は、すべて要確認" });
  if (options.branch?.startsWith("claude/sweep-")) add({ code: "sweep-branch", message: "週次巡回のブランチからの PR" });

  const { entities, errors } = loadDataset(root);
  const result = validateDataset(entities, errors);
  const errorCount = result.issues.filter((i) => i.level === "error").length;
  if (errorCount > 0) add({ code: "invalid", message: `aya validate の誤りが ${errorCount} 件ある` });

  const byFile = new Map(entities.map((e) => [e.file, e]));
  const baseDirs = new Set(
    git(root, ["ls-tree", "-r", "--name-only", base, "--", "data"])
      .split("\n")
      .map((f) => f.split("/")[1])
      .filter(Boolean),
  );

  // 生成した索引（data/README.md、data/<フォルダ>/README.md）は、作り直した結果と同じなら数えない
  const indexes = buildFolderIndexes(result);
  for (const { status, file } of changedFiles(root, base)) {
    if (file === `data/${INDEX_FILE}` || new RegExp(`^data/[^/]+/${INDEX_FILE}$`).test(file)) {
      const expected = indexes.get(file);
      const current = status === "D" ? undefined : readFileSync(join(root, file), "utf8");
      if (expected !== current) add({ code: "stale-index", file, message: "索引が生成した内容と違う（pnpm aya index で作り直す）" });
      continue;
    }
    const m = /^data\/([^/]+)\/[^/]+\.md$/.exec(file);
    if (file.startsWith(".github/")) {
      add({ code: "workflow", file, message: "ワークフローなど .github/ の変更（D-035。必ず人が確認する）" });
      continue;
    }
    if (!m || !isEntityDir(m[1]!)) {
      add({ code: "non-data", file, message: "データ以外の変更" });
      continue;
    }
    if (status === "D") {
      add({ code: "deleted", file, message: "実体の削除" });
      continue;
    }
    const current = byFile.get(file);
    if (!current) continue; // 読み込みの誤りは invalid で数えた
    const data = current.data;
    const old = status === "A" ? null : readAt(root, base, file);

    if (status === "A" && !baseDirs.has(m[1]!)) add({ code: "new-type", file, message: `新しい種類の実体（${m[1]}）` });

    if (data.type === "source") {
      if (data.reliability === "D") add({ code: "d-source", file, message: "信頼度 D の出典" });
      if (old && (old.reliability !== data.reliability || old.kind !== data.kind)) {
        add({ code: "source-changed", file, message: "既存の出典の信頼度か種別の変更" });
      }
      continue;
    }

    const status_ = result.statuses.get(String(data.id));
    if (!status_) continue;
    const oldValues = new Map(old ? leaves(old).map((l) => [l.text, JSON.stringify(l.value)]) : []);
    const newLeaves = leaves(data);
    const newTexts = new Set(newLeaves.map((l) => l.text));
    const changed = new Set(newLeaves.filter((l) => oldValues.get(l.text) !== JSON.stringify(l.value)).map((l) => l.text));

    for (const text of oldValues.keys()) {
      if (!newTexts.has(text)) add({ code: "removed-field", file, path: text, message: "項目の削除" });
    }

    // 値の変わった項目と、出典の差し替えで確認済みでなくなった項目
    const oldStatus: EntityStatus | null = old ? computeStatus(old, result.dataset.sources) : null;
    const wasVerified = new Set(oldStatus?.fields.filter((f) => f.state === "verified").map((f) => f.path) ?? []);
    const requiredTexts = new Set(requiredLeaves(data).map((l) => l.text));
    for (const f of status_.fields) {
      const touched = changed.has(f.path) || (wasVerified.has(f.path) && f.state !== "verified");
      if (!touched || !requiredTexts.has(f.path)) continue;
      if (f.state === "conflict") add({ code: "conflict", file, path: f.path, message: "食い違いのある項目" });
      else if (f.state !== "verified") {
        const onlyD = f.supports.length > 0 && f.supports.every((s) => s.reliability === "D");
        add({
          code: onlyD ? "d-source" : "unverified",
          file,
          path: f.path,
          message: onlyD ? "信頼度 D の出典だけで支えた項目" : "信頼度 A・B の出典で支えられていない項目",
        });
      }
    }

    const oldConflicts = new Set(((old?.conflicts as unknown[]) ?? []).map((c) => JSON.stringify(c)));
    for (const c of (data.conflicts as unknown[] | undefined) ?? []) {
      if (!oldConflicts.has(JSON.stringify(c))) {
        add({ code: "conflict", file, path: String((c as { field?: unknown }).field), message: "conflicts の追加・変更" });
      }
    }

    for (const text of changed) {
      if (isPrivacy(data, text)) {
        add({ code: "privacy", file, path: text, message: "私生活に関わる項目" });
        break;
      }
    }
  }

  return { decision: reasons.length > 0 ? "review" : "auto", base, reasons: summarizeReasons(reasons) };
}

/**
 * 理由を PR のコメントに書ける長さにまとめる。同じファイルの同じ種類の理由は 1 行にし、項目のパスは 5 つまで書く。
 * 行が `maxLines` を超えたら、残りを種類ごとの件数の 1 行ずつにまとめる。判定（要確認かどうか）は変えない
 * （GitHub のコメントは 65536 文字まで。信頼度 C の公演を多く足した PR でコメントが書けず、判定が失敗した）
 */
export function summarizeReasons(reasons: Reason[], maxLines = 60): Reason[] {
  const groups = new Map<string, { reason: Reason; paths: string[] }>();
  for (const r of reasons) {
    const key = `${r.code}\u0000${r.message}\u0000${r.file ?? ""}`;
    const g = groups.get(key);
    if (g) {
      if (r.path !== undefined) g.paths.push(r.path);
    } else groups.set(key, { reason: r, paths: r.path !== undefined ? [r.path] : [] });
  }
  const merged: Reason[] = [...groups.values()].map(({ reason, paths }) => {
    const shown = paths.slice(0, 5).join("` `");
    const rest = paths.length > 5 ? ` ほか ${paths.length - 5} 項目` : "";
    return paths.length > 0 ? { ...reason, path: shown + rest } : { ...reason };
  });
  if (merged.length <= maxLines) return merged;
  const kept = merged.slice(0, maxLines);
  const counts = new Map<string, { code: ReasonCode; message: string; n: number }>();
  for (const r of merged.slice(maxLines)) {
    const c = counts.get(r.message) ?? { code: r.code, message: r.message, n: 0 };
    c.n++;
    counts.set(r.message, c);
  }
  for (const c of counts.values()) kept.push({ code: c.code, message: `${c.message}（ほか ${c.n} ファイル）` });
  return kept;
}
