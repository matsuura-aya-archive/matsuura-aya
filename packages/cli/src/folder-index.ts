// data/ の各フォルダの索引（README.md）を作る（docs/PLAN.md §9.3）。
// GitHub と Obsidian で、フォルダを開いたときに一覧が見えるようにする。生成物なので手で書かない
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DIR_TO_TYPE, TYPE_DIRS, worksSungByMatsuura, type EntityDir, type EntityStatus, type EntityType, type ValidationResult } from "@aya/schema";

export const INDEX_FILE = "README.md";

const HEADER = "<!-- 生成物。`pnpm aya index` で作り直す。手で書かない -->";

const DIR_LABEL: Record<EntityDir, string> = {
  people: "人物",
  groups: "グループ",
  organizations: "組織",
  works: "楽曲",
  recordings: "音源",
  "release-groups": "作品",
  releases: "盤",
  tours: "ツアー",
  performances: "公演・出演",
  venues: "会場",
  productions: "番組・作品",
  appearances: "出演回",
  publications: "出版物",
  features: "掲載",
  awards: "受賞",
  milestones: "年表",
  quotes: "発言",
  "cultural-references": "文化的影響",
  distributions: "配信・公開",
  news: "ニュース",
  sources: "出典",
};

const STATE_LABEL: Record<EntityStatus["state"], string> = {
  verified: "確認済み",
  partial: "一部が未確認",
  unverified: "未確認",
};

const str = (v: unknown): string | undefined => (typeof v === "string" && v !== "" ? v : undefined);

/** 表のセルに入れる文字列。`|` と改行を崩さないようにする */
function cell(text: string): string {
  return text.replace(/\r?\n/g, " ").replace(/\|/g, "\\|");
}

/** リンクの文字列。`[` `]` を崩さないようにする */
function linkText(text: string): string {
  return cell(text).replace(/([[\]])/g, "\\$1");
}

function refLabel(ref: unknown, byId: ValidationResult["dataset"]["byId"]): string | undefined {
  if (typeof ref !== "string") return undefined;
  const target = byId.get(ref);
  return target ? entityLabel(target.data, byId) : ref;
}

/** 一覧に出す名前 */
export function entityLabel(data: Record<string, unknown>, byId?: ValidationResult["dataset"]["byId"]): string {
  const name = data.name as { ja?: unknown } | undefined;
  const label = str(name?.ja) ?? str(data.title) ?? str(data.description) ?? str(data.summary) ?? str(data.episode);
  if (label) return label;
  if (byId) {
    // 名前のない公演・出演回は、ツアー・番組・会場の名前で示す
    const parts = [refLabel(data.tour, byId) ?? refLabel(data.production, byId), refLabel(data.venue, byId)].filter(Boolean);
    if (parts.length > 0) return parts.join("、");
  }
  return String(data.id ?? "").replace(/^[^/]+\//, "");
}

/** 一覧に出す日付 */
export function entityDate(data: Record<string, unknown>): string | undefined {
  const period = data.period as { from?: unknown } | undefined;
  return (
    str(data.date) ??
    str(data.first_release_date) ??
    str(data.release_date) ??
    str(data.published) ??
    str(period?.from)
  );
}

/** 種類ごとに足す列 */
function extraColumn(type: EntityType, data: Record<string, unknown>): { head: string; value: string } | undefined {
  switch (type) {
    case "release":
      return { head: "品番", value: str(data.catalog_number) ?? "" };
    case "source":
      return { head: "信頼度", value: str(data.reliability) ?? "" };
    default:
      return typeof data.kind === "string" ? { head: "種別", value: data.kind } : undefined;
  }
}

/** 日付の並び順。`[A..B]` や範囲は先頭の日付で並べる */
function sortKey(date: string | undefined): string {
  return date ? (/\d{4}(-\d{2}){0,2}/.exec(date)?.[0] ?? "9999") : "9999";
}

/** data/<フォルダ>/README.md と data/README.md の中身を作る。鍵はリポジトリのルートからのパス */
export function buildFolderIndexes(result: ValidationResult): Map<string, string> {
  const { dataset, statuses } = result;
  const byDir = new Map<EntityDir, Record<string, unknown>[]>();
  for (const [id, e] of dataset.byId) {
    const dir = id.split("/")[0] as EntityDir;
    if (!Object.hasOwn(DIR_TO_TYPE, dir)) continue;
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir)!.push(e.data);
  }

  const sung = worksSungByMatsuura(dataset.entities);
  const out = new Map<string, string>();
  const top: string[] = [HEADER, "", "# データ", "", "| フォルダ | 内容 | 件数 |", "|---|---|---|"];
  for (const dir of Object.values(TYPE_DIRS)) {
    const items = byDir.get(dir);
    if (!items || items.length === 0) continue;
    const type = DIR_TO_TYPE[dir];
    top.push(`| [${dir}](${dir}/${INDEX_FILE}) | ${DIR_LABEL[dir]} | ${items.length} |`);

    const rows = items.map((data) => {
      const id = String(data.id);
      return {
        id,
        slug: id.slice(dir.length + 1),
        label: entityLabel(data, dataset.byId),
        date: entityDate(data),
        extra: extraColumn(type, data),
        state: statuses.get(id)?.state,
      };
    });
    const hasDate = rows.some((r) => r.date);
    rows.sort((a, b) => (hasDate ? sortKey(a.date).localeCompare(sortKey(b.date)) : 0) || a.id.localeCompare(b.id));
    const extraHead = rows.find((r) => r.extra)?.extra?.head;
    const hasState = type !== "source";

    // 楽曲は、松浦が歌ったものだけを一覧にする。ほかの歌手だけが歌った楽曲は、別の節に分ける（D-077）
    const others = dir === "works" ? rows.filter((r) => !sung.has(r.id)) : [];
    const head = ["名前", ...(hasDate ? ["日付"] : []), ...(extraHead ? [extraHead] : []), ...(hasState ? ["状態"] : [])];
    const lines = [
      HEADER,
      "",
      `# ${DIR_LABEL[dir]}（${dir}）`,
      "",
      `${dir === "works" ? `松浦が歌った楽曲 ${items.length - others.length} 件（ほかに、松浦が歌っていない楽曲 ${others.length} 件）` : `${items.length} 件`}。[データの一覧に戻る](../${INDEX_FILE})`,
      "",
      `| ${head.join(" | ")} |`,
      `|${head.map(() => "---").join("|")}|`,
    ];
    const row = (r: (typeof rows)[number]) => {
      const cells = [
        `[${linkText(r.label)}](${r.slug}.md)`,
        ...(hasDate ? [cell(r.date ?? "")] : []),
        ...(extraHead ? [cell(r.extra?.value ?? "")] : []),
        ...(hasState ? [r.state ? STATE_LABEL[r.state] : ""] : []),
      ];
      return `| ${cells.join(" | ")} |`;
    };
    for (const r of rows) if (!others.includes(r)) lines.push(row(r));
    if (others.length > 0) {
      lines.push(
        "",
        "## 松浦が歌っていない楽曲",
        "",
        `${others.length} 件。合同公演の曲順や収録盤から参照するために登録した、ほかの歌手だけが歌った楽曲。サイトの楽曲の一覧には載せない。`,
        "",
        `| ${head.join(" | ")} |`,
        `|${head.map(() => "---").join("|")}|`,
        ...others.map(row),
      );
    }
    out.set(`data/${dir}/${INDEX_FILE}`, `${lines.join("\n")}\n`);
  }
  out.set(`data/${INDEX_FILE}`, `${top.join("\n")}\n`);
  return out;
}

/** 今ある索引のうち、作るべきものと中身の違うもの・要らないもの */
export function staleIndexes(root: string, expected: Map<string, string>): { file: string; reason: "changed" | "missing" | "extra" }[] {
  const stale: { file: string; reason: "changed" | "missing" | "extra" }[] = [];
  for (const [file, text] of expected) {
    const full = join(root, file);
    if (!existsSync(full)) stale.push({ file, reason: "missing" });
    else if (readFileSync(full, "utf8") !== text) stale.push({ file, reason: "changed" });
  }
  let dirs: string[] = [];
  try {
    dirs = readdirSync(join(root, "data"));
  } catch {
    // data/ がなければ何もない
  }
  for (const dir of dirs) {
    const file = `data/${dir}/${INDEX_FILE}`;
    if (!expected.has(file) && existsSync(join(root, file))) stale.push({ file, reason: "extra" });
  }
  return stale;
}

/** 索引を書き直す。変えたファイルを返す */
export function writeIndexes(root: string, expected: Map<string, string>): string[] {
  const stale = staleIndexes(root, expected);
  for (const { file, reason } of stale) {
    if (reason === "extra") rmSync(join(root, file));
    else writeFileSync(join(root, file), expected.get(file)!);
  }
  return stale.map((s) => s.file);
}
