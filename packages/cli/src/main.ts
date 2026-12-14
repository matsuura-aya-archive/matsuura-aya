#!/usr/bin/env node
// aya コマンド（docs/PLAN.md §16 のステップ6）
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import {
  ENTITY_TYPES,
  UNIVERSE_FILES,
  computeCoverage,
  renderCoverage,
  SLUG_RE,
  TYPE_DIRS,
  isEntityType,
  loadDataset,
  privateOverlap,
  shingles,
  textUnits,
  validateDataset,
  type EntityFile,
  type Issue,
  type EntityStatus,
  type FieldState,
} from "@aya/schema";
import { classify } from "./classify.ts";
import { checkLinks, linkTargets, renderLinkReport } from "./links.ts";
import { buildFolderIndexes, staleIndexes, writeIndexes } from "./folder-index.ts";
import { autoMergedFiles, pickFacts } from "./sample.ts";
import { writeExport } from "./export.ts";

const USAGE = `使い方: aya <コマンド> [オプション]

  new <種類> <スラッグ> [--name 名前]   雛形から実体を作る
  validate [ファイル...] [--json]       data/ 全体を検査する（ファイルを指定すると、その分だけ表示）
  queue [--type 種類] [--state 状態] [--json]
                                        確認済みでない項目を一覧にする（状態: unverified / conflict / missing）
  classify [--base main] [--branch 名前] [--force-review] [--json]
                                        変更を「自動」と「要確認」に分ける（docs/adr/0006）
  coverage [--json]                     網羅率（全件の一覧の登録、確認状態、項目の埋まり方、出典）を出す（#103）
  index [--check]                       data/ の各フォルダの索引（README.md）を作り直す（--check は古ければ 1 で終わる）
  links [--json]                        外部リンク（Wayback の保存のない出典の URL、配信のリンク）の死活を確かめる（PLAN §6.4）。切れていれば 1 で終わる
  sample [--since 日付] [--count 件数] [--seed 種] [--ref main]
                                        抜き取り検査の対象を選び、JSON で出す（docs/PLAN.md §10.10）
  export [--out <フォルダ>]              MCP サーバと Release 用の aya.sqlite と aya.json を作る（docs/adr/0008。既定は dist/export）

共通: --root <リポジトリのルート>（省略時はカレントから上にたどる）
種類: ${ENTITY_TYPES.join(", ")}`;

function findRoot(start: string): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml")) && existsSync(join(dir, "templates"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) throw new Error("リポジトリのルートが見つからない。--root で指定する");
    dir = parent;
  }
}

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function cmdNew(root: string, args: string[], name: string | undefined): number {
  const [type, slug] = args;
  if (!type || !slug) {
    console.error("aya new <種類> <スラッグ> [--name 名前]");
    return 2;
  }
  if (!isEntityType(type)) {
    console.error(`未知の種類: ${type}\n種類: ${ENTITY_TYPES.join(", ")}`);
    return 2;
  }
  if (!SLUG_RE.test(slug)) {
    console.error(`スラッグは ASCII の小文字ケバブケースにする（docs/PLAN.md §5.2）: ${slug}`);
    return 2;
  }
  const id = `${TYPE_DIRS[type]}/${slug}`;
  const file = join(root, "data", `${id}.md`);
  if (existsSync(file)) {
    console.error(`すでにある: data/${id}.md`);
    return 1;
  }
  const template = readFileSync(join(root, "templates", `${type}.md`), "utf8");
  const text = template
    .replaceAll("{{id}}", id)
    .replaceAll("{{today}}", today())
    .replaceAll("{{name}}", name ? JSON.stringify(name) : '""');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  console.log(`data/${id}.md`);
  return 0;
}

/** 非公開領域（出典の写し）。ないときは、非公開の本文との一致を見ない */
const PRIVATE_ROOT = process.env.AYA_PRIVATE_ROOT ?? "/media/recordings/matsuura-aya-private";

/**
 * 公開する文字列が、出典の非公開の写し（最新の .txt）と長く一致していないか（PLAN §6.4、#107）。
 * 写しは CI にないので、ここ（手元と vm-lab の aya validate）だけで見る
 */
function privateOverlapIssues(entities: EntityFile[]): Issue[] {
  const dir = join(PRIVATE_ROOT, "sources");
  if (!existsSync(dir)) return [];
  const cache = new Map<string, Set<string> | null>();
  const load = (ref: string): Set<string> | null => {
    if (cache.has(ref)) return cache.get(ref)!;
    const d = join(dir, ref.replace(/^sources\//, ""));
    const txt = existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".txt")).sort().at(-1) : undefined;
    const set = txt ? shingles(readFileSync(join(d, txt), "utf8")) : null;
    cache.set(ref, set);
    return set;
  };
  const out: Issue[] = [];
  for (const e of entities) {
    const units = textUnits(e.data);
    for (const s of (e.data.sources as { ref?: string }[] | undefined) ?? []) {
      const set = s?.ref ? load(s.ref) : null;
      const hit = set && privateOverlap(units, set);
      if (hit) {
        out.push({ level: "error", file: e.file, path: hit.path, message: `出典 ${s.ref} の本文と長く一致する（「${hit.match.slice(0, 15)}…」）。自分の言葉で要約する` });
        break;
      }
    }
  }
  return out;
}

function cmdValidate(root: string, files: string[], json: boolean): number {
  const { entities, errors } = loadDataset(root);
  const issues = [...validateDataset(entities, errors).issues, ...privateOverlapIssues(entities)];
  const wanted = new Set(files.map((f) => f.replace(/^\.\//, "")));
  const shown = wanted.size > 0 ? issues.filter((i) => wanted.has(i.file)) : issues;
  const errorCount = shown.filter((i) => i.level === "error").length;
  if (json) {
    console.log(JSON.stringify({ files: entities.length + errors.length, issues: shown }, null, 2));
  } else {
    for (const i of shown) {
      const label = i.level === "error" ? "誤り" : "注意";
      console.log(`${label} ${i.file}${i.path ? ` ${i.path}` : ""}: ${i.message}`);
    }
    console.log(`${entities.length + errors.length} ファイル、誤り ${errorCount} 件、注意 ${shown.length - errorCount} 件`);
  }
  return errorCount > 0 ? 1 : 0;
}

const STATES: FieldState[] = ["unverified", "conflict", "missing"];
const STATE_LABEL: Record<FieldState, string> = {
  verified: "確認済み",
  unverified: "未確認",
  conflict: "食い違いあり",
  missing: "出典なし",
};

function cmdQueue(root: string, type: string | undefined, state: string | undefined, json: boolean): number {
  if (type && !isEntityType(type)) {
    console.error(`未知の種類: ${type}`);
    return 2;
  }
  if (state && !STATES.includes(state as FieldState)) {
    console.error(`状態は ${STATES.join(" / ")} のどれか`);
    return 2;
  }
  const { entities, errors } = loadDataset(root);
  const { statuses, dataset } = validateDataset(entities, errors);
  const want = (s: FieldState) => (state ? s === state : s !== "verified");
  const items: { id: string; file: string; state: EntityStatus["state"]; fields: { path: string; state: FieldState; sources: string[] }[] }[] = [];
  const summary: Record<string, Record<EntityStatus["state"], number>> = {};
  for (const [id, s] of [...statuses].sort(([a], [b]) => a.localeCompare(b))) {
    const t = String(dataset.byId.get(id)?.data.type);
    if (type && t !== type) continue;
    summary[t] ??= { verified: 0, partial: 0, unverified: 0 };
    summary[t][s.state] += 1;
    const fields = s.fields.filter((f) => want(f.state)).map((f) => ({ path: f.path, state: f.state, sources: f.supports.map((x) => x.ref) }));
    if (fields.length > 0) items.push({ id, file: dataset.byId.get(id)!.file, state: s.state, fields });
  }
  if (json) {
    console.log(JSON.stringify({ summary, items }, null, 2));
    return 0;
  }
  for (const item of items) {
    console.log(`${item.id}（${item.file}）`);
    for (const f of item.fields) {
      console.log(`  ${STATE_LABEL[f.state]} ${f.path}${f.sources.length ? `  ← ${f.sources.join(", ")}` : ""}`);
    }
  }
  console.log("\n種類ごとの実体の数（全項目確認済み / 一部が未確認 / 未確認）");
  for (const [t, c] of Object.entries(summary)) console.log(`  ${t}: ${c.verified} / ${c.partial} / ${c.unverified}`);
  return 0;
}

function cmdCoverage(root: string, json: boolean): number {
  const { entities, errors } = loadDataset(root);
  const { statuses } = validateDataset(entities, errors);
  const universes = UNIVERSE_FILES.filter(([, f]) => existsSync(join(root, f))).map(([name, f]) => ({ name, markdown: readFileSync(join(root, f), "utf8") }));
  const c = computeCoverage(entities, statuses, universes);
  console.log(json ? JSON.stringify(c, null, 2) : renderCoverage(c, { listMissing: true }));
  return 0;
}

function cmdIndex(root: string, check: boolean): number {
  const { entities, errors } = loadDataset(root);
  const expected = buildFolderIndexes(validateDataset(entities, errors));
  if (check) {
    const stale = staleIndexes(root, expected);
    for (const s of stale) console.log(`${s.reason === "extra" ? "要らない" : s.reason === "missing" ? "ない" : "古い"} ${s.file}`);
    if (stale.length > 0) console.log("pnpm aya index で作り直す");
    return stale.length > 0 ? 1 : 0;
  }
  const changed = writeIndexes(root, expected);
  for (const f of changed) console.log(f);
  console.log(`索引 ${expected.size} 件のうち ${changed.length} 件を書き直した`);
  return 0;
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      root: { type: "string" },
      out: { type: "string" },
      json: { type: "boolean", default: false },
      name: { type: "string" },
      type: { type: "string" },
      state: { type: "string" },
      base: { type: "string", default: "main" },
      branch: { type: "string" },
      "force-review": { type: "boolean", default: false },
      check: { type: "boolean", default: false },
      since: { type: "string" },
      count: { type: "string", default: "5" },
      seed: { type: "string" },
      ref: { type: "string", default: "main" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const [command, ...rest] = positionals;
  if (values.help || !command) {
    console.log(USAGE);
    return command ? 0 : 2;
  }
  const root = values.root ? resolve(values.root) : findRoot(process.cwd());
  switch (command) {
    case "new":
      return cmdNew(root, rest, values.name);
    case "links": {
      const { entities } = loadDataset(root);
      const results = await checkLinks(linkTargets(entities));
      console.log(values.json ? JSON.stringify(results, null, 2) : renderLinkReport(results));
      return results.some((r) => !r.ok) ? 1 : 0;
    }
    case "validate":
      return cmdValidate(root, rest, values.json);
    case "queue":
      return cmdQueue(root, values.type, values.state, values.json);
    case "coverage":
      return cmdCoverage(root, values.json);
    case "index":
      return cmdIndex(root, values.check);
    case "sample": {
      const since = values.since ?? new Date(Date.now() - 7 * 86400 * 1000).toISOString().slice(0, 10);
      const count = Number(values.count);
      if (!Number.isInteger(count) || count < 1) {
        console.error("--count は 1 以上の整数");
        return 2;
      }
      const seed = values.seed ?? today();
      const files = autoMergedFiles(root, since, values.ref);
      const { entities, errors } = loadDataset(root);
      const { candidates, facts } = pickFacts(validateDataset(entities, errors), files, count, seed);
      console.log(JSON.stringify({ since, ref: values.ref, seed, files: files.size, candidates, facts }, null, 2));
      return 0;
    }
    case "export": {
      const { entities, errors } = loadDataset(root);
      const result = validateDataset(entities, errors);
      const n = result.issues.filter((i) => i.level === "error").length;
      if (n > 0) {
        console.error(`data/ に誤りが ${n} 件ある。aya validate で直してから書き出す`);
        return 1;
      }
      const outDir = resolve(values.out ?? join(root, "dist", "export"));
      const ex = writeExport(root, outDir, result);
      console.log(`${outDir} に書き出した（実体 ${ex.meta.entities} 件、参照 ${ex.meta.refs} 件）`);
      return 0;
    }
    case "classify": {
      const result = classify({
        root,
        base: values.base,
        branch: values.branch ?? process.env.GITHUB_HEAD_REF,
        forceReview: values["force-review"],
      });
      if (values.json) console.log(JSON.stringify(result, null, 2));
      else {
        console.log(result.decision === "auto" ? "判定: 自動" : "判定: 要確認");
        for (const r of result.reasons) console.log(`  - ${r.message}${r.file ? `: ${r.file}` : ""}${r.path ? ` ${r.path}` : ""}`);
      }
      return 0;
    }
    default:
      console.error(`未知のコマンド: ${command}\n\n${USAGE}`);
      return 2;
  }
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 2;
}
