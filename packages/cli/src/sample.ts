// 抜き取り検査の対象を選ぶ（docs/PLAN.md §10.10、DECISIONS の D-041）
// 前の週に「Review: auto」でマージされたコミットが変えた実体から、出典で確認済みの項目を無作為に選ぶ
import { execFileSync } from "node:child_process";
import { formatPath, leaves, type ValidationResult } from "@aya/schema";

export interface SampleSource {
  id: string;
  title: string | null;
  url: string | null;
  wayback: string | null;
  private_copy: boolean;
  reliability: string | null;
  locator: string | null;
}

export interface SampleFact {
  id: string;
  file: string;
  path: string;
  value: unknown;
  /** value の中の参照（他の実体の ID）を「名前（ID）」に置き換えたもの。出典と照合するのはこちら */
  value_resolved: unknown;
  sources: SampleSource[];
  commit: string;
}

function git(root: string, args: string[]): string {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

/** since 以降に「Review: auto」で入ったコミットが変えた data/ のファイルと、そのコミット */
export function autoMergedFiles(root: string, since: string, ref: string): Map<string, string> {
  const out = new Map<string, string>();
  const log = git(root, ["log", ref, `--since=${since}`, "--format=%H%x1f%B%x1e"]);
  for (const record of log.split("\x1e")) {
    const [hash, body] = record.trim().split("\x1f");
    if (!hash || !body || !/^Review: auto\s*$/m.test(body)) continue;
    const files = git(root, ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", hash.trim(), "--", "data"]);
    for (const file of files.split("\n")) {
      if (file && file.endsWith(".md") && !file.endsWith("/README.md") && !out.has(file)) out.set(file, hash.trim());
    }
  }
  return out;
}

/** 文字列から決まる乱数（同じ種なら同じ選び方になる） */
function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);

/** 値の中の参照を、参照先の名前に置き換える（参照の ID は出典の本文に載らないため） */
function resolveRefs(value: unknown, byId: ValidationResult["dataset"]["byId"]): unknown {
  if (typeof value === "string") {
    const target = byId.get(value)?.data;
    if (!target) return value;
    const name = target.name as { ja?: unknown } | undefined;
    const label = str(name?.ja) ?? str(target.title) ?? str(target.description);
    return label ? `${label}（${value}）` : value;
  }
  if (Array.isArray(value)) return value.map((v) => resolveRefs(v, byId));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveRefs(v, byId)]));
  return value;
}

/** 変わったファイルの実体のうち、確認済みの項目を候補にし、n 件を選ぶ */
export function pickFacts(result: ValidationResult, files: Map<string, string>, n: number, seed: string): { candidates: number; facts: SampleFact[] } {
  const { dataset, statuses } = result;
  const byFile = new Map([...dataset.byId.values()].map((e) => [e.file, e]));
  const candidates: SampleFact[] = [];
  for (const [file, commit] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
    const entity = byFile.get(file);
    if (!entity || entity.data.type === "source") continue;
    const id = String(entity.data.id);
    const status = statuses.get(id);
    if (!status) continue;
    const values = new Map(leaves(entity.data).map((l) => [formatPath(l.path), l.value]));
    for (const field of status.fields) {
      if (field.state !== "verified") continue;
      const sources = field.supports.map((s) => {
        const d = dataset.byId.get(s.ref)?.data ?? {};
        return {
          id: s.ref,
          title: str(d.title),
          url: str(d.url),
          wayback: str(d.wayback),
          private_copy: d.private_copy === true,
          reliability: s.reliability,
          locator: str(d.locator),
        };
      });
      const value = values.get(field.path) ?? null;
      candidates.push({ id, file, path: field.path, value, value_resolved: resolveRefs(value, dataset.byId), sources, commit });
    }
  }
  const random = rng(seed);
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j]!, candidates[i]!];
  }
  return { candidates: candidates.length, facts: candidates.slice(0, n) };
}
