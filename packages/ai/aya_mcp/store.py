"""aya.sqlite（`aya export` の出力。ADR 0008 §1）を読み取り専用で引く。

確認状態は export が packages/schema で計算した値をそのまま返し、ここで計算し直さない（ADR 0002）。
"""

from __future__ import annotations

import json
import re
import sqlite3
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Any

# 回答に添える注意（PLAN §11: 未確認や reported_only の事実はその旨を添える）
STATE_NOTE = {
    "verified": None,
    "partial": "一部の項目が未確認（信頼度 C の出典だけ）か、食い違いがある",
    "unverified": "未確認（信頼度 A・B の出典で確かめられていない）",
}
FIELD_NOTE = {
    "unverified": "未確認",
    "conflict": "出典どうしが食い違い、採る値が決まっていない",
    "missing": "出典がない",
}
DATE_RE = re.compile(r"^\d{4}(-\d{2}){0,2}$")


def _year_key(date: str | None) -> str:
    """EDTF の日付から並べ替えの鍵（YYYY-MM-DD の前方）を取る。`[2001-04-11..2002-08-02]` は先頭を使う"""
    if not date:
        return ""
    m = re.search(r"\d{4}(-\d{2}){0,2}", date)
    return m.group(0) if m else ""


@dataclass
class Store:
    path: Path

    def __post_init__(self) -> None:
        if not self.path.exists():
            raise FileNotFoundError(f"{self.path} がない。先に `pnpm aya export` を実行する")
        self._conn: sqlite3.Connection | None = None
        self._ino = 0

    @property
    def db(self) -> sqlite3.Connection:
        """毎晩の aya export がファイルを置き換えたら、開き直す（再起動しなくても新しい版を引く）"""
        ino = self.path.stat().st_ino
        if self._conn is None or ino != self._ino:
            if self._conn is not None:
                self._conn.close()
            self._conn = sqlite3.connect(f"file:{self.path}?mode=ro", uri=True, check_same_thread=False)
            self._conn.row_factory = sqlite3.Row
            self._ino = ino
        return self._conn

    # ---- 共通 ----

    def meta(self) -> dict[str, Any]:
        rows = {r["key"]: r["value"] for r in self.db.execute("SELECT key, value FROM meta")}
        if "counts" in rows:
            rows["counts"] = json.loads(rows["counts"])
        return rows

    def _brief(self, row: sqlite3.Row) -> dict[str, Any]:
        out = {"id": row["id"], "type": row["type"], "name": row["name"], "date": row["date"], "state": row["state"]}
        note = STATE_NOTE.get(row["state"] or "")
        if note:
            out["note"] = note
        return out

    def _row(self, entity_id: str) -> sqlite3.Row | None:
        return self.db.execute("SELECT * FROM entities WHERE id = ?", (entity_id,)).fetchone()

    def brief_of(self, entity_id: str) -> dict[str, Any] | None:
        r = self._row(entity_id)
        return self._brief(r) if r else None

    def name_of(self, entity_id: str) -> str | None:
        r = self.db.execute("SELECT name FROM entities WHERE id = ?", (entity_id,)).fetchone()
        return r["name"] if r else None

    # ---- 事実の検索 ----

    def search(self, query: str, type: str | None = None, limit: int = 20) -> list[dict[str, Any]]:
        """名前・項目・本文の部分一致。3 文字以上は FTS5（trigram）、2 文字以下は LIKE"""
        query = query.strip()
        if not query:
            return []
        limit = max(1, min(limit, 100))
        params: list[Any]
        if len(query) >= 3:
            phrase = '"' + query.replace('"', '""') + '"'
            sql = (
                "SELECT e.*, snippet(entities_fts, 2, '【', '】', '…', 16) AS snip, bm25(entities_fts, 0, 5.0, 1.0) AS score "
                "FROM entities_fts f JOIN entities e ON e.id = f.id WHERE entities_fts MATCH ?"
            )
            params = [phrase]
        else:
            like = "%" + query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
            sql = (
                "SELECT e.*, NULL AS snip, CASE WHEN f.name LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END AS score "
                "FROM entities_fts f JOIN entities e ON e.id = f.id WHERE (f.name LIKE ? ESCAPE '\\' OR f.text LIKE ? ESCAPE '\\')"
            )
            params = [like, like, like]
        if type:
            sql += " AND e.type = ?"
            params.append(type)
        # 出典は、種類を指定しないときは後ろに回す
        sql += " ORDER BY e.type = 'source', score, e.date LIMIT ?"
        params.append(limit)
        out = []
        for r in self.db.execute(sql, params):
            item = self._brief(r)
            if r["snip"]:
                item["snippet"] = r["snip"]
            out.append(item)
        return out

    def get_entity(self, entity_id: str) -> dict[str, Any] | None:
        r = self._row(entity_id)
        if r is None:
            return None
        data = json.loads(r["data"])
        fields = [dict(f) for f in self.db.execute("SELECT path, state, supports, physical, resolved_conflict FROM fields WHERE id = ? ORDER BY ord", (entity_id,))]
        source_ids: list[str] = []
        caveats = []
        for f in fields:
            f["supports"] = json.loads(f["supports"])
            f["physical"] = bool(f["physical"])
            for s in f["supports"]:
                if s not in source_ids:
                    source_ids.append(s)
            if f["state"] in FIELD_NOTE:
                caveats.append({"path": f["path"], "state": f["state"], "note": FIELD_NOTE[f["state"]]})
            if f["resolved_conflict"] is None:
                del f["resolved_conflict"]
        if data.get("reported_only"):
            caveats.append({"path": "reported_only", "state": "reported", "note": "報道されたことだけを記録している（事実かは確かめていない）"})
        out = self._brief(r)
        out.update(
            {
                "physical": bool(r["physical"]),
                "data": data,
                "body": r["body"],
                "file": r["file"],
                "fields": fields,
                "caveats": caveats,
                "sources": [self._source_brief(s) for s in source_ids],
                "names": {ref: self.name_of(ref) for ref in self._out_refs(entity_id) if ref not in source_ids},
            }
        )
        return out

    def _source_brief(self, source_id: str) -> dict[str, Any]:
        r = self._row(source_id)
        if r is None:
            return {"id": source_id}
        d = json.loads(r["data"])
        return {
            "id": source_id,
            "title": d.get("title"),
            "reliability": d.get("reliability"),
            "kind": d.get("kind"),
            "publisher": d.get("publisher"),
            "published": d.get("published"),
            "url": d.get("url"),
            "wayback": d.get("wayback"),
        }

    def _out_refs(self, entity_id: str) -> list[str]:
        return list(dict.fromkeys(r["dst"] for r in self.db.execute("SELECT dst FROM refs WHERE src = ?", (entity_id,))))

    def _where(self, type: str | None, date_from: str | None, date_to: str | None, state: str | None) -> tuple[str, list[Any]]:
        conds, params = [], []
        if type:
            conds.append("type = ?")
            params.append(type)
        if state:
            conds.append("state = ?")
            params.append(state)
        if date_from:
            conds.append("date IS NOT NULL AND substr(ltrim(date, '['), 1, 10) >= ?")
            params.append(date_from)
        if date_to:
            conds.append("date IS NOT NULL AND substr(ltrim(date, '['), 1, ?) <= ?")
            params.extend([len(date_to), date_to])
        return (" WHERE " + " AND ".join(conds) if conds else ""), params

    def list_entities(
        self, type: str | None = None, date_from: str | None = None, date_to: str | None = None, state: str | None = None, limit: int = 50, offset: int = 0
    ) -> dict[str, Any]:
        where, params = self._where(type, date_from, date_to, state)
        total = self.db.execute(f"SELECT count(*) FROM entities{where}", params).fetchone()[0]
        rows = self.db.execute(
            f"SELECT * FROM entities{where} ORDER BY date IS NULL, ltrim(date, '['), id LIMIT ? OFFSET ?",
            [*params, max(1, min(limit, 200)), max(0, offset)],
        )
        return {"total": total, "items": [self._brief(r) for r in rows]}

    # ---- 集計・統計 ----

    def count(self, type: str | None = None, date_from: str | None = None, date_to: str | None = None, state: str | None = None, group_by: str | None = None) -> dict[str, Any]:
        where, params = self._where(type, date_from, date_to, state)
        if group_by is None:
            return {"count": self.db.execute(f"SELECT count(*) FROM entities{where}", params).fetchone()[0]}
        if group_by == "year":
            key = "substr(ltrim(date, '['), 1, 4)"
        elif group_by in ("type", "state"):
            key = group_by
        elif group_by == "kind":
            key = "json_extract(data, '$.kind')"
        else:
            raise ValueError("group_by は year、type、state、kind のどれか")
        rows = self.db.execute(f"SELECT {key} AS k, count(*) AS n FROM entities{where} GROUP BY k ORDER BY k", params)
        return {"group_by": group_by, "counts": {(r["k"] if r["k"] is not None else "（なし）"): r["n"] for r in rows}}

    def timeline(self, date_from: str, date_to: str | None = None, types: list[str] | None = None, limit: int = 100) -> list[dict[str, Any]]:
        where, params = self._where(None, date_from, date_to or date_from, None)
        if types:
            where += " AND type IN (" + ",".join("?" * len(types)) + ")"
            params.extend(types)
        else:
            # 出典は日付順の年表に入れない
            where += " AND type != 'source'"
        rows = self.db.execute(f"SELECT * FROM entities{where} ORDER BY ltrim(date, '['), type, id LIMIT ?", [*params, max(1, min(limit, 500))])
        return [self._brief(r) for r in rows]

    def resolve_work(self, work: str) -> list[dict[str, Any]]:
        """楽曲の ID か名前から楽曲を引く。名前は完全一致を先に、なければ部分一致"""
        if work.startswith("works/"):
            r = self._row(work)
            return [self._brief(r)] if r else []
        exact = self.db.execute("SELECT * FROM entities WHERE type = 'work' AND name = ?", (work,)).fetchall()
        if exact:
            return [self._brief(r) for r in exact]
        def fold(s: str) -> str:
            # 全角・半角（？と?など）と、♡・空白の違いを無視する
            return re.sub(r"[♡♥\s]", "", unicodedata.normalize("NFKC", s)).replace("〜", "~").replace("～", "~")

        norm = fold(work)
        rows = self.db.execute("SELECT * FROM entities WHERE type = 'work'").fetchall()
        same = [r for r in rows if norm and fold(r["name"]) == norm]
        if same:
            return [self._brief(r) for r in same]
        return [self._brief(r) for r in rows if norm and norm in fold(r["name"])][:10]

    def song_stats(self, work_id: str) -> dict[str, Any] | None:
        work = self._row(work_id)
        if work is None:
            return None
        uses = [dict(u) for u in self.db.execute("SELECT via, ref, path, date FROM song_uses WHERE work = ?", (work_id,))]
        perf = [u for u in uses if u["via"] == "performance"]
        rel = [u for u in uses if u["via"] == "release"]
        rec = [u for u in uses if u["via"] == "recording"]
        perf_sorted = sorted((u for u in perf if u["date"]), key=lambda u: _year_key(u["date"]))
        rel_sorted = sorted((u for u in rel if u["date"]), key=lambda u: _year_key(u["date"]))

        def use_brief(u: dict[str, Any]) -> dict[str, Any]:
            return {"id": u["ref"], "name": self.name_of(u["ref"]), "date": u["date"], "path": u["path"]}

        release_ids = list(dict.fromkeys(u["ref"] for u in rel_sorted + [u for u in rel if not u["date"]]))
        return {
            "work": self._brief(work),
            "performances": {
                "count": len(perf),
                "shows": len({u["ref"] for u in perf}),
                "first": use_brief(perf_sorted[0]) if perf_sorted else None,
                "last": use_brief(perf_sorted[-1]) if perf_sorted else None,
                "by_year": _by_year(perf_sorted),
            },
            "recordings": [{"id": u["ref"], "name": self.name_of(u["ref"])} for u in rec],
            "releases": {
                "count": len(release_ids),
                "first": use_brief(rel_sorted[0]) if rel_sorted else None,
                "items": [{"id": r, "name": self.name_of(r)} for r in release_ids[:50]],
            },
            "note": "数は data/ に登録した公演の曲順・音源・盤から数えたもの。登録の漏れがあれば実際より少ない",
        }

    # ---- 文脈 ----

    def related(self, entity_id: str, limit: int = 50) -> dict[str, Any] | None:
        if self._row(entity_id) is None:
            return None
        limit = max(1, min(limit, 200))
        out_rows = self.db.execute(
            "SELECT r.path, e.* FROM refs r JOIN entities e ON e.id = r.dst WHERE r.src = ? AND e.type != 'source' LIMIT ?", (entity_id, limit)
        ).fetchall()
        in_rows = self.db.execute(
            "SELECT r.path, e.* FROM refs r JOIN entities e ON e.id = r.src WHERE r.dst = ? ORDER BY ltrim(e.date, '[') LIMIT ?", (entity_id, limit)
        ).fetchall()
        in_total = self.db.execute("SELECT count(*) FROM refs WHERE dst = ?", (entity_id,)).fetchone()[0]
        return {
            "id": entity_id,
            "refers_to": [{**self._brief(r), "via": r["path"]} for r in out_rows],
            "referred_by": [{**self._brief(r), "via": r["path"]} for r in in_rows],
            "referred_by_total": in_total,
        }

    # ---- 発言 ----

    def search_quotes(self, query: str | None = None, speaker: str | None = None, limit: int = 20) -> list[dict[str, Any]]:
        limit = max(1, min(limit, 100))
        if query and query.strip():
            hits = [h["id"] for h in self.search(query, type="quote", limit=100)]
        else:
            hits = [r["id"] for r in self.db.execute("SELECT id FROM entities WHERE type = 'quote' ORDER BY ltrim(date, '[')")]
        out = []
        for qid in hits:
            r = self._row(qid)
            if r is None:
                continue
            d = json.loads(r["data"])
            if speaker and d.get("speaker") != speaker:
                continue
            item = self._brief(r)
            item.update(
                {
                    "speaker": d.get("speaker"),
                    "speaker_name": self.name_of(d["speaker"]) if d.get("speaker") else None,
                    "summary": d.get("summary"),
                    "excerpt": d.get("excerpt"),
                    "context": d.get("context"),
                    "from": d.get("from"),
                    "sources": [s.get("ref") for s in d.get("sources", [])],
                }
            )
            out.append(item)
            if len(out) >= limit:
                break
        return out


def _by_year(uses: list[dict[str, Any]]) -> dict[str, int]:
    out: dict[str, int] = {}
    for u in uses:
        y = _year_key(u["date"])[:4]
        if y:
            out[y] = out.get(y, 0) + 1
    return out
