"""MCP サーバの評価（ADR 0008 §5）。

- 意味の検索: 質問をそのまま semantic_search（公開）に渡し、expect の ID が上位 5 件に入る割合（再現率）
- 道具: tool の呼び出しの結果に tool_expect の文字列が入るか

使い方（packages/ai で）:
  uv run python -m eval.run                                  # 既定の索引（dist/export/aya-vec.sqlite）
  uv run python -m eval.run --vec dist/export/aya-vec-310m.sqlite --label 310m
  uv run python -m eval.run --out ../../docs/eval/2026-12-14.md   # 結果を Markdown に書く
"""

from __future__ import annotations

import argparse
import asyncio
import json
import time
from pathlib import Path
from typing import Any

import yaml

from aya_mcp.server import Semantic, build_server
from aya_mcp.store import Store

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CATEGORIES = {"fact": "事実の検索", "aggregate": "集計・統計", "context": "文脈・解説", "quote": "発言・エピソード"}
K = 5


def tool_text(result: Any) -> str:
    return "".join(getattr(c, "text", "") for c in result.content)


async def evaluate(questions: list[dict[str, Any]], db: Path, vec: Path) -> dict[str, Any]:
    server = build_server(Store(db), Semantic(vec, None))
    rows = []
    timings = []
    for q in questions:
        t = time.time()
        sem = json.loads(tool_text(await server.call_tool("semantic_search", {"query": q["question"], "limit": K})))
        timings.append(time.time() - t)
        if "public_error" in sem or "error" in sem:
            raise SystemExit(sem.get("public_error") or sem.get("error"))
        got = [h["id"] for h in sem["public"]]
        expect = q.get("expect", [])
        hit = [e for e in expect if e in got]
        row: dict[str, Any] = {"id": q["id"], "category": q["category"], "question": q["question"], "recall": len(hit) / len(expect) if expect else None, "missed": [e for e in expect if e not in got], "top": got}
        if q.get("tool"):
            text = tool_text(await server.call_tool(q["tool"]["name"], q["tool"].get("args", {})))
            missing = [v for v in q.get("tool_expect", []) if str(v) not in text]
            row["tool"] = q["tool"]["name"]
            row["tool_ok"] = not missing
            row["tool_missing"] = missing
        rows.append(row)
    return {"rows": rows, "query_seconds": {"first": round(timings[0], 1), "median": round(sorted(timings[1:])[len(timings[1:]) // 2], 3)}}


def summarize(rows: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    out = {}
    for cat in [*CATEGORIES, "all"]:
        rs = [r for r in rows if cat == "all" or r["category"] == cat]
        rec = [r["recall"] for r in rs if r["recall"] is not None]
        tools = [r["tool_ok"] for r in rs if "tool_ok" in r]
        out[cat] = {
            "questions": len(rs),
            "recall_at_5": round(sum(rec) / len(rec), 3) if rec else None,
            "tool_pass": f"{sum(tools)}/{len(tools)}" if tools else "—",
        }
    return out


def markdown(label: str, meta: dict[str, Any], vec: Path, res: dict[str, Any]) -> str:
    summ = summarize(res["rows"])
    lines = [
        f"## {label}",
        "",
        f"- データ: コミット `{str(meta.get('commit'))[:12]}`（{meta.get('created')}）",
        f"- 索引: `{vec.name}`",
        f"- 質問の埋め込みと検索の時間: 初回 {res['query_seconds']['first']} 秒（モデルの読み込みを含む）、2 問目からの中央値 {res['query_seconds']['median']} 秒",
        "",
        "| 類型 | 問 | 意味の検索の再現率（上位 5 件） | 道具 |",
        "|---|---|---|---|",
    ]
    for cat, s in summ.items():
        name = CATEGORIES.get(cat, "全体")
        lines.append(f"| {name} | {s['questions']} | {s['recall_at_5']} | {s['tool_pass']} |")
    lines += ["", "| 問 | 再現率 | 入らなかった ID | 道具 |", "|---|---|---|---|"]
    for r in res["rows"]:
        tool = "—" if "tool_ok" not in r else ("通った" if r["tool_ok"] else "足りない: " + "、".join(f"`{m}`" for m in r["tool_missing"]))
        missed = "、".join(f"`{m}`" for m in r["missed"]) or "—"
        lines.append(f"| {r['id']} {r['question']} | {r['recall']:.2f} | {missed} | {tool} |")
    return "\n".join(lines) + "\n"


def main() -> None:
    p = argparse.ArgumentParser(prog="eval.run")
    p.add_argument("--questions", type=Path, default=HERE / "questions.yaml")
    p.add_argument("--db", type=Path, default=ROOT / "dist" / "export" / "aya.sqlite")
    p.add_argument("--vec", type=Path, default=None, help="公開の索引（既定は aya.sqlite と同じフォルダの aya-vec.sqlite）")
    p.add_argument("--label", default="Ruri v3 130m")
    p.add_argument("--out", type=Path, default=None, help="結果の Markdown を足すファイル")
    args = p.parse_args()
    questions = yaml.safe_load(args.questions.read_text(encoding="utf-8"))
    vec = args.vec or args.db.parent / "aya-vec.sqlite"
    res = asyncio.run(evaluate(questions, args.db, vec))
    md = markdown(args.label, Store(args.db).meta(), vec, res)
    print(md)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("a", encoding="utf-8") as f:
            f.write(md + "\n")


if __name__ == "__main__":
    main()
