"""ベクトル索引（ADR 0008 §3）のテスト。埋め込みは偽物を使い、Ruri v3 を読み込まない"""

from __future__ import annotations

import hashlib
from pathlib import Path

import pytest

from aya_mcp.textify import chunk, decode, extract, snippet

sqlite_vec = pytest.importorskip("sqlite_vec")

from aya_mcp import vec  # noqa: E402


def test_decode_shift_jis_meta() -> None:
    html = '<meta http-equiv="Content-Type" content="text/html; charset=Shift_JIS"><p>松浦亜弥</p>'.encode("cp932")
    assert "松浦亜弥" in decode(html)


def test_extract_html_skips_script(tmp_path: Path) -> None:
    f = tmp_path / "a.html"
    f.write_text("<html><script>var x='消える';</script><p>残る文章</p><p>次の段落</p></html>", encoding="utf-8")
    text = extract(f) or ""
    assert "残る文章" in text and "消える" not in text
    assert "残る文章\n" in text


def test_chunk_lengths() -> None:
    text = "\n".join(f"これは{i}番目の段落で、松浦亜弥の公演について書いてある。" for i in range(100))
    parts = chunk(text)
    assert parts and all(len(p) <= 500 for p in parts)
    assert all(len(p) >= 100 for p in parts[:-1])


def test_snippet_is_short_and_centered() -> None:
    text = "あ" * 300 + "ドッキドキ！LOVEメール" + "い" * 300
    s = snippet(text, "LOVEメール", 100)
    assert len(s) <= 100 and "LOVEメール" in s


class FakeEmbedder(vec.Embedder):
    """文字の 2 文字の並びを数えた粗いベクトル（テスト用）"""

    def __init__(self) -> None:
        super().__init__("fake")
        self.calls = 0

    @property
    def dim(self) -> int:
        return vec.DIM

    def _vec(self, text: str) -> bytes:
        import struct

        v = [0.0] * vec.DIM
        for i in range(len(text) - 1):
            v[int(hashlib.md5(text[i : i + 2].encode()).hexdigest(), 16) % vec.DIM] += 1.0
        n = sum(x * x for x in v) ** 0.5 or 1.0
        return struct.pack(f"{vec.DIM}f", *(x / n for x in v))

    def docs(self, texts: list[str]) -> list[bytes]:
        self.calls += len(texts)
        return [self._vec(t) for t in texts]

    def query(self, text: str) -> bytes:
        return self._vec(text)


def _write_private(root: Path) -> None:
    a = root / "sources" / "foo-interview" / "2026-12-01.html"
    a.parent.mkdir(parents=True)
    a.write_text("<p>" + "インタビューで松浦亜弥は、地元の姫路で歌手を目指したきっかけを語った。" * 3 + "</p>", encoding="utf-8")
    b = root / "research" / "x" / "page.html"
    b.parent.mkdir(parents=True)
    b.write_text("<p>" + "コンサートの曲順と会場の記録。横浜アリーナで桃色片想いを歌った。" * 3 + "</p>", encoding="utf-8")
    (root / "research" / "x" / "NOTES.md").write_text("作業のメモ。索引に入れない" * 10, encoding="utf-8")


def test_private_index_incremental(tmp_path: Path) -> None:
    root = tmp_path / "private"
    _write_private(root)
    emb = FakeEmbedder()
    db = vec.connect(tmp_path / "v.sqlite")
    s1 = vec.update(db, vec.private_docs(root, None), emb, log=lambda _: None)
    assert s1["docs"] == 2 and emb.calls == s1["texts"] > 0
    # 変わっていなければ埋め込まない
    s2 = vec.update(db, vec.private_docs(root, None), emb, log=lambda _: None)
    assert s2["changed"] == 0 and s2["embedded"] == 0
    # 消えたファイルの塊は消える
    (root / "research" / "x" / "page.html").unlink()
    s3 = vec.update(db, vec.private_docs(root, None), emb, log=lambda _: None)
    assert s3["removed"] == 1
    assert db.execute("SELECT count(*) FROM vec_texts").fetchone()[0] == s3["texts"]
    db.close()

    idx = vec.VecIndex(tmp_path / "v.sqlite", private=True, embedder=emb)
    hits = idx.search("姫路で歌手を目指した", k=3)
    assert hits[0]["key"] == "sources/foo-interview/2026-12-01.html"
    assert hits[0]["folder"] == "foo-interview"
    assert all(len(h["snippet"]) <= vec.SNIPPET_MAX for h in hits)
    grep = idx.grep("姫路")
    assert grep and "姫路" in grep[0]["snippet"] and len(grep[0]["snippet"]) <= vec.SNIPPET_MAX


def test_private_index_refuses_outside(tmp_path: Path) -> None:
    with pytest.raises(SystemExit):
        vec.ensure_private_path(tmp_path / "private-vec.sqlite")
