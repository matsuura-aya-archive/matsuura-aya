// 計画した実体を data/ の Markdown にする。書き方は手で書いたファイルに合わせる
// （小さな対応表は 1 行の { }、対応表の並びは 1 行ずつ）
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Document, isScalar, isSeq, visit } from "yaml";

function scalarOnly(n: unknown): boolean {
  return isScalar(n) || (isSeq(n) && n.items.every((i) => isScalar(i)));
}

export function entityToMarkdown(data: Record<string, unknown>): string {
  const clean = Object.fromEntries(Object.entries(data).filter(([k, v]) => k !== "body" && v !== undefined));
  const doc = new Document(clean);
  visit(doc, {
    Map(_, node, path) {
      if (path.length > 1) node.flow = node.items.every((p) => scalarOnly(p.value));
    },
    Seq(_, node) {
      if (node.items.every((i) => isScalar(i))) node.flow = true;
    },
  });
  // JAN や長さ（m:ss）が数値に読まれないよう、数字だけの文字列と長さは引用符で囲む
  visit(doc, {
    Scalar(_, node) {
      if (typeof node.value === "string" && /^\d+(?::\d{2})?$/.test(node.value)) node.type = "QUOTE_DOUBLE";
    },
  });
  const yaml = doc.toString({ lineWidth: 0, flowCollectionPadding: true });
  const body = typeof data.body === "string" ? `\n${data.body}\n` : "";
  return `---\n${yaml}---\n${body}`;
}

export function writeEntity(root: string, id: string, data: Record<string, unknown>): string {
  const file = join(root, "data", `${id}.md`);
  if (existsSync(file)) throw new Error(`既にある（上書きしない）: data/${id}.md`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, entityToMarkdown(data));
  return file;
}

