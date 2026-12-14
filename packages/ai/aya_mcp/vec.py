"""公開・非公開のベクトル索引（ADR 0008 §3）。Ruri v3 で埋め込み、sqlite-vec に入れる。

索引のファイルの形（公開・非公開で同じ）:
- texts: 文章の塊。hash が同じ塊は 1 つにまとめ、埋め込みも 1 回だけ作る
- vec_texts: texts.id を rowid にした埋め込み（コサイン距離）
- chunks: どの実体（公開）かファイル（非公開）の何番目の塊か
- docs: 実体・ファイルごとの指紋（変わっていなければ読み直さない）と付帯情報
- texts_fts: 塊の全文検索（trigram。非公開の search_quotes 用）

非公開の索引は非公開領域の中にしか書かない。エクスポート・Release に入れない。
"""

from __future__ import annotations

import json
import os
import sqlite3
import sys
import time
from collections.abc import Callable, Iterable, Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .textify import RESEARCH_EXT, SOURCE_EXT, chunk, extract, snippet, text_hash

MODEL = "cl-nagoya/ruri-v3-130m"
DIM = 512  # 130m の次元。310m は 768（索引を作るときにモデルから決める）
DOC_PREFIX = "検索文書: "
QUERY_PREFIX = "検索クエリ: "
PRIVATE_ROOT = Path(os.environ.get("AYA_PRIVATE_ROOT", "/media/recordings/matsuura-aya-private"))
SNIPPET_MAX = 100  # 非公開の索引から返す抜き出しの上限（ADR 0008 §3）

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS texts (id INTEGER PRIMARY KEY, hash TEXT NOT NULL UNIQUE, text TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS docs (key TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, info TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS chunks (key TEXT NOT NULL, ord INTEGER NOT NULL, text_id INTEGER NOT NULL, PRIMARY KEY (key, ord));
CREATE INDEX IF NOT EXISTS chunks_text ON chunks (text_id);
CREATE VIRTUAL TABLE IF NOT EXISTS vec_texts USING vec0 (embedding float[{dim}] distance_metric=cosine);
CREATE VIRTUAL TABLE IF NOT EXISTS texts_fts USING fts5 (text, content='texts', content_rowid='id', tokenize='trigram');
"""


def connect(path: Path, readonly: bool = False, dim: int = DIM) -> sqlite3.Connection:
    import sqlite_vec  # rag の依存の組

    db = sqlite3.connect(f"file:{path}?mode=ro", uri=True, check_same_thread=False) if readonly else sqlite3.connect(path)
    db.enable_load_extension(True)
    sqlite_vec.load(db)
    db.enable_load_extension(False)
    db.row_factory = sqlite3.Row
    if not readonly:
        db.executescript(SCHEMA.format(dim=dim))
    return db


class Embedder:
    """Ruri v3 を初めて使うときに読み込む（読み込みに数十秒かかる）"""

    def __init__(self, model: str = MODEL) -> None:
        self.name = model
        self._model: Any = None

    def _load(self) -> Any:
        if self._model is None:
            import logging

            from sentence_transformers import SentenceTransformer

            logging.getLogger("httpx").setLevel(logging.WARNING)
            try:
                # 取得済みなら Hugging Face に問い合わせない
                self._model = SentenceTransformer(self.name, device="cpu", local_files_only=True)
            except OSError:
                self._model = SentenceTransformer(self.name, device="cpu")
        return self._model

    @property
    def dim(self) -> int:
        return int(self._load().get_sentence_embedding_dimension())

    def docs(self, texts: list[str]) -> list[bytes]:
        vecs = self._load().encode([DOC_PREFIX + t for t in texts], batch_size=16, normalize_embeddings=True, show_progress_bar=False)
        return [v.astype("float32").tobytes() for v in vecs]

    def query(self, text: str) -> bytes:
        return self._load().encode([QUERY_PREFIX + text], normalize_embeddings=True, show_progress_bar=False)[0].astype("float32").tobytes()


_EMBEDDERS: dict[str, Embedder] = {}


def get_embedder(name: str) -> Embedder:
    """同じモデルは 1 回だけ読み込む（公開・非公開の索引で共有する）"""
    if name not in _EMBEDDERS:
        _EMBEDDERS[name] = Embedder(name)
    return _EMBEDDERS[name]


@dataclass
class Doc:
    key: str
    fingerprint: str
    info: dict[str, Any]
    load: Callable[[], list[str]]  # 塊を返す（指紋が変わったときだけ呼ぶ）


def update(db: sqlite3.Connection, docs: Iterable[Doc], embedder: Embedder, log: Callable[[str], None] = print, batch: int = 64) -> dict[str, int]:
    """docs に合わせて索引を更新する。指紋の同じ文書は読まない。埋め込みは新しい hash の塊だけ作る"""
    stats = {"docs": 0, "changed": 0, "removed": 0, "embedded": 0, "texts": 0}
    seen: set[str] = set()
    pending: list[tuple[int, str]] = []
    old_fp = {r["key"]: r["fingerprint"] for r in db.execute("SELECT key, fingerprint FROM docs")}
    started = time.time()

    def flush() -> None:
        if not pending:
            return
        vecs = embedder.docs([t for _, t in pending])
        db.executemany("INSERT INTO vec_texts (rowid, embedding) VALUES (?, ?)", [(i, v) for (i, _), v in zip(pending, vecs, strict=True)])
        stats["embedded"] += len(pending)
        pending.clear()
        db.commit()
        rate = stats["embedded"] / max(1e-6, time.time() - started)
        log(f"  埋め込み {stats['embedded']} 件（{rate:.1f} 件/秒）")

    # 前の実行が途中で止まり、埋め込みのない塊があれば先に作る
    pending.extend((r["id"], r["text"]) for r in db.execute("SELECT id, text FROM texts WHERE id NOT IN (SELECT rowid FROM vec_texts)"))
    for d in docs:
        stats["docs"] += 1
        seen.add(d.key)
        if old_fp.get(d.key) == d.fingerprint:
            continue
        stats["changed"] += 1
        db.execute("DELETE FROM chunks WHERE key = ?", (d.key,))
        for ord_, text in enumerate(d.load()):
            h = text_hash(text)
            row = db.execute("SELECT id FROM texts WHERE hash = ?", (h,)).fetchone()
            if row is None:
                tid = db.execute("INSERT INTO texts (hash, text) VALUES (?, ?)", (h, text)).lastrowid
                db.execute("INSERT INTO texts_fts (rowid, text) VALUES (?, ?)", (tid, text))
                pending.append((tid, text))
            else:
                tid = row["id"]
            db.execute("INSERT OR REPLACE INTO chunks (key, ord, text_id) VALUES (?, ?, ?)", (d.key, ord_, tid))
        db.execute(
            "INSERT OR REPLACE INTO docs (key, fingerprint, info) VALUES (?, ?, ?)", (d.key, d.fingerprint, json.dumps(d.info, ensure_ascii=False))
        )
        if len(pending) >= batch:
            flush()
    flush()
    # なくなった文書と、どこからも使われない塊を消す
    gone = [k for k in old_fp if k not in seen]
    for k in gone:
        db.execute("DELETE FROM chunks WHERE key = ?", (k,))
        db.execute("DELETE FROM docs WHERE key = ?", (k,))
    stats["removed"] = len(gone)
    orphans = [r["id"] for r in db.execute("SELECT id, text FROM texts WHERE id NOT IN (SELECT text_id FROM chunks)")]
    for tid in orphans:
        text = db.execute("SELECT text FROM texts WHERE id = ?", (tid,)).fetchone()["text"]
        db.execute("INSERT INTO texts_fts (texts_fts, rowid, text) VALUES ('delete', ?, ?)", (tid, text))
        db.execute("DELETE FROM vec_texts WHERE rowid = ?", (tid,))
        db.execute("DELETE FROM texts WHERE id = ?", (tid,))
    stats["texts"] = db.execute("SELECT count(*) FROM texts").fetchone()[0]
    db.execute("INSERT OR REPLACE INTO meta (key, value) VALUES ('model', ?), ('updated', ?)", (embedder.name, time.strftime("%Y-%m-%dT%H:%M:%S%z")))
    db.commit()
    return stats


# ---- 公開の索引: aya.sqlite の実体ごとの文章 ----


def public_docs(export_db: Path) -> Iterator[Doc]:
    src = sqlite3.connect(f"file:{export_db}?mode=ro", uri=True)
    src.row_factory = sqlite3.Row
    rows = src.execute("SELECT e.id, e.type, e.name, e.date, f.text FROM entities e JOIN entities_fts f ON f.id = e.id ORDER BY e.id").fetchall()
    src.close()
    for r in rows:
        head = f"{r['name']}（{r['type']}{'、' + r['date'] if r['date'] else ''}）"
        body = r["text"] or ""
        fp = text_hash(head + "\n" + body)

        def load(head: str = head, body: str = body) -> list[str]:
            # 塊ごとに見出しを付け、何の実体の文章かを埋め込みに残す
            parts = chunk(body) or [""]
            return [f"{head}\n{p}".strip() for p in parts]

        yield Doc(r["id"], fp, {"type": r["type"]}, load)


# ---- 非公開の索引: 非公開領域の sources/ と research/ ----


def source_reliability(export_db: Path | None) -> dict[str, str | None]:
    if export_db is None or not export_db.exists():
        return {}
    src = sqlite3.connect(f"file:{export_db}?mode=ro", uri=True)
    out = {r[0].removeprefix("sources/"): r[1] for r in src.execute("SELECT id, json_extract(data, '$.reliability') FROM entities WHERE type = 'source'")}
    src.close()
    return out


def private_docs(root: Path, export_db: Path | None) -> Iterator[Doc]:
    rel = source_reliability(export_db)
    for sub, exts in (("sources", SOURCE_EXT), ("research", RESEARCH_EXT)):
        base = root / sub
        if not base.is_dir():
            continue
        for f in sorted(base.rglob("*")):
            if not f.is_file() or f.suffix.lower() not in exts or any(p.startswith("_") for p in f.relative_to(base).parts):
                continue
            st = f.stat()
            key = str(f.relative_to(root))
            if sub == "sources":
                sid = f.relative_to(base).parts[0]
                info = {"source": f"sources/{sid}" if sid in rel else None, "reliability": rel.get(sid), "folder": sid}
            else:
                info = {"source": None, "reliability": None, "folder": "research"}

            def load(f: Path = f) -> list[str]:
                text = extract(f)
                return chunk(text) if text else []

            yield Doc(key, f"{st.st_size}:{st.st_mtime_ns}:{info['reliability']}", info, load)


def ensure_private_path(path: Path) -> None:
    root = PRIVATE_ROOT.resolve()
    if root not in path.resolve().parents:
        raise SystemExit(f"非公開の索引は {root} の中にしか書かない（{path}）")


# ---- 引く ----


class VecIndex:
    def __init__(self, path: Path, private: bool, embedder: Embedder | None = None) -> None:
        if not path.exists():
            raise FileNotFoundError(f"{path} がない。先に `python -m aya_mcp.index {'private' if private else 'public'}` を実行する")
        self.db = connect(path, readonly=True)
        model = self.db.execute("SELECT value FROM meta WHERE key = 'model'").fetchone()
        # 索引を作ったモデルで質問を埋め込む
        self.embedder = embedder or get_embedder(model["value"] if model else MODEL)
        self.private = private

    def knn(self, query: str, k: int) -> list[tuple[int, float]]:
        q = self.embedder.query(query)
        rows = self.db.execute("SELECT rowid, distance FROM vec_texts WHERE embedding MATCH ? AND k = ?", (q, k)).fetchall()
        return [(r["rowid"], r["distance"]) for r in rows]

    def hits(self, text_ids: list[tuple[int, float | None]], query: str) -> list[dict[str, Any]]:
        """塊を、それを含む実体・ファイルごとの結果にする（同じ実体・ファイルは最初の 1 件だけ）。非公開は抜き出しを SNIPPET_MAX 字までにする"""
        out = []
        seen: set[str] = set()
        for tid, dist in text_ids:
            text = self.db.execute("SELECT text FROM texts WHERE id = ?", (tid,)).fetchone()["text"]
            places = self.db.execute("SELECT c.key, c.ord, d.info FROM chunks c JOIN docs d ON d.key = c.key WHERE c.text_id = ? ORDER BY c.key", (tid,)).fetchall()
            for p in places:
                if p["key"] in seen:
                    continue
                seen.add(p["key"])
                item: dict[str, Any] = {"key": p["key"], "chunk": p["ord"], "score": None if dist is None else round(1 - dist, 4), **json.loads(p["info"])}
                item["snippet"] = snippet(text, query, SNIPPET_MAX if self.private else 200)
                out.append(item)
        return out

    def search(self, query: str, k: int = 10) -> list[dict[str, Any]]:
        return self.hits(self.knn(query, k), query)

    def grep(self, query: str, limit: int = 20) -> list[dict[str, Any]]:
        """塊の中の文字列の一致（3 文字以上は trigram の全文検索）"""
        q = query.strip()
        if len(q) >= 3:
            rows = self.db.execute("SELECT rowid FROM texts_fts WHERE texts_fts MATCH ? LIMIT ?", ('"' + q.replace('"', '""') + '"', limit)).fetchall()
        else:
            like = "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
            rows = self.db.execute("SELECT id AS rowid FROM texts WHERE text LIKE ? ESCAPE '\\' LIMIT ?", (like, limit)).fetchall()
        return self.hits([(r["rowid"], None) for r in rows], q)[:limit]


def main(argv: list[str] | None = None) -> None:
    import argparse

    p = argparse.ArgumentParser(prog="aya_mcp.index", description="公開・非公開のベクトル索引を作る・更新する（変わった分だけ埋め込む）")
    p.add_argument("scope", choices=["public", "private"])
    root = Path(__file__).resolve().parents[3]
    p.add_argument("--db", type=Path, default=Path(os.environ.get("AYA_DB", root / "dist" / "export" / "aya.sqlite")), help="aya.sqlite")
    p.add_argument("--out", type=Path, default=None, help="索引のパス（既定は公開 dist/export/aya-vec.sqlite、非公開は非公開領域の index/private-vec.sqlite）")
    p.add_argument("--private-root", type=Path, default=PRIVATE_ROOT)
    p.add_argument("--model", default=MODEL, help="埋め込みのモデル（評価で 310m と比べるときに変える。既定は Ruri v3 130m）")
    args = p.parse_args(argv)
    if not args.db.exists():
        raise SystemExit(f"{args.db} がない。先に `pnpm aya export` を実行する")
    embedder = Embedder(args.model)
    if args.scope == "public":
        out = args.out or args.db.parent / "aya-vec.sqlite"
        docs: Iterable[Doc] = public_docs(args.db)
    else:
        out = args.out or args.private_root / "index" / "private-vec.sqlite"
        ensure_private_path(out)
        out.parent.mkdir(parents=True, exist_ok=True)
        docs = private_docs(args.private_root, args.db)
    if out.exists():
        made = connect(out, readonly=True).execute("SELECT value FROM meta WHERE key = 'model'").fetchone()
        if made and made["value"] != args.model:
            raise SystemExit(f"{out} は {made['value']} で作った索引。モデルを変えるなら別の --out にする")
    db = connect(out, dim=embedder.dim)
    log = lambda m: print(m, file=sys.stderr, flush=True)  # noqa: E731
    stats = update(db, docs, embedder, log=log)
    db.execute("INSERT OR REPLACE INTO meta (key, value) VALUES ('scope', ?)", (args.scope,))
    db.commit()
    db.close()
    log(f"{out}: 文書 {stats['docs']}（変わった {stats['changed']}、消えた {stats['removed']}）、塊 {stats['texts']}、新しく埋め込んだ {stats['embedded']}")
