"""保存した本文（HTML、テキスト、PDF、wikitext）から文章を取り出し、埋め込み用に区切る（ADR 0008 §3）。

標準ライブラリだけで動く（PDF だけ pypdf を使う。rag の依存の組）。
"""

from __future__ import annotations

import hashlib
import re
import unicodedata
from html.parser import HTMLParser
from pathlib import Path

# 区切りの長さ（文字数）。Ruri v3 は長い入力も読めるが、CPU の速さと、抜き出しの絞りやすさで短めにする
CHUNK_MIN = 200
CHUNK_MAX = 500

HTML_EXT = {".html", ".htm", ".php", ".raw"}
TEXT_EXT = {".txt"}
# 調査の保存（research/）は、取ってきた資料だけを読む。作業の指示・メモ・JSON は入れない
RESEARCH_EXT = HTML_EXT | {".pdf", ".wikitext"}
SOURCE_EXT = HTML_EXT | TEXT_EXT | {".pdf", ".wikitext"}

_SKIP_TAGS = {"script", "style", "noscript", "template", "svg", "iframe", "object"}
_BLOCK_TAGS = {
    "p", "div", "br", "li", "ul", "ol", "tr", "td", "th", "table", "h1", "h2", "h3", "h4", "h5", "h6",
    "section", "article", "header", "footer", "nav", "dd", "dt", "dl", "blockquote", "pre", "title", "hr", "form", "option",
}  # fmt: skip
_CHARSET_RE = re.compile(rb"charset\s*=\s*[\"']?\s*([A-Za-z0-9_\-]+)", re.I)


class _Text(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self.skip = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in _SKIP_TAGS:
            self.skip += 1
        elif tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in _SKIP_TAGS:
            self.skip = max(0, self.skip - 1)
        elif tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if not self.skip:
            self.parts.append(data)


def decode(raw: bytes) -> str:
    """meta の charset を先に試し、なければ UTF-8、Shift_JIS（cp932）、EUC-JP の順に試す"""
    m = _CHARSET_RE.search(raw[:4096])
    tried: list[str] = []
    if m:
        name = m.group(1).decode("ascii", "ignore").lower()
        name = {"shift_jis": "cp932", "sjis": "cp932", "x-sjis": "cp932", "windows-31j": "cp932"}.get(name, name)
        tried.append(name)
    for enc in [*tried, "utf-8", "cp932", "euc_jp"]:
        try:
            return raw.decode(enc)
        except (LookupError, UnicodeDecodeError):
            continue
    return raw.decode("utf-8", errors="replace")


def html_to_text(html: str) -> str:
    p = _Text()
    try:
        p.feed(html)
        p.close()
    except Exception:  # 壊れた HTML でも取れた分は使う
        pass
    return "".join(p.parts)


def wikitext_to_text(src: str) -> str:
    s = re.sub(r"<!--.*?-->", "", src, flags=re.S)
    s = re.sub(r"<ref[^>/]*/>|<ref[^>]*>.*?</ref>", "", s, flags=re.S)
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)
    s = re.sub(r"'{2,}", "", s)
    return s


def pdf_to_text(path: Path) -> str:
    import logging

    from pypdf import PdfReader  # rag の依存の組

    logging.getLogger("pypdf").setLevel(logging.ERROR)

    return "\n".join((page.extract_text() or "") for page in PdfReader(str(path)).pages)


def looks_html(raw: bytes) -> bool:
    head = raw[:2048].lower()
    return b"<html" in head or b"<!doctype html" in head or b"<body" in head


def extract(path: Path) -> str | None:
    """ファイルから文章を取り出す。読めない種類は None"""
    ext = path.suffix.lower()
    raw = path.read_bytes()
    if ext == ".pdf" and raw.startswith(b"%PDF"):
        # 同じ名前の .txt（取り出し済み）があれば、そちらを使う
        if path.with_suffix(".txt").exists():
            return None
        try:
            return pdf_to_text(path)
        except Exception:
            return None
    if ext == ".pdf":
        # 拡張子が .pdf でも中身が HTML のもの（保存の失敗）がある
        return html_to_text(decode(raw)) if looks_html(raw) else None
    if ext in HTML_EXT or (ext not in TEXT_EXT and ext != ".wikitext" and looks_html(raw)):
        if not looks_html(raw) and ext == ".raw":
            return decode(raw)
        return html_to_text(decode(raw))
    if ext == ".wikitext":
        return wikitext_to_text(decode(raw))
    if ext in TEXT_EXT:
        return decode(raw)
    return None


def _lines(text: str) -> list[str]:
    out = []
    for line in unicodedata.normalize("NFKC", text).splitlines():
        line = re.sub(r"[ \t　\xa0]+", " ", line).strip()
        if len(line) >= 2:
            out.append(line)
    return out


def chunk(text: str, min_len: int = CHUNK_MIN, max_len: int = CHUNK_MAX) -> list[str]:
    """行（段落）をまとめて min_len 以上 max_len 以下の塊にする。長い行は max_len で切る"""
    chunks: list[str] = []
    buf = ""
    for line in _lines(text):
        while len(line) > max_len:
            if buf:
                chunks.append(buf)
                buf = ""
            chunks.append(line[:max_len])
            line = line[max_len:]
        if buf and len(buf) + 1 + len(line) > max_len:
            chunks.append(buf)
            buf = ""
        buf = f"{buf}\n{line}" if buf else line
        if len(buf) >= min_len:
            chunks.append(buf)
            buf = ""
    if buf:
        # 短い残りは前の塊に足せるなら足す
        if chunks and len(chunks[-1]) + 1 + len(buf) <= max_len:
            chunks[-1] = f"{chunks[-1]}\n{buf}"
        else:
            chunks.append(buf)
    # 記号だけ・数字だけの塊は捨てる
    return [c for c in chunks if len(re.sub(r"[\W\d_]", "", c)) >= 10]


def text_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def snippet(text: str, query: str, width: int = 100) -> str:
    """query の文字列（なければ query の 2 文字の並びが最も多く当たる場所）を中心に width 字以下を抜き出す"""
    flat = text.replace("\n", " ")
    if len(flat) <= width:
        return flat
    q = unicodedata.normalize("NFKC", query).strip()
    pos = flat.find(q) if q else -1
    if pos < 0 and len(q) >= 2:
        grams = {q[i : i + 2] for i in range(len(q) - 1)}
        best, best_n = -1, 0
        for i in range(0, len(flat) - 1):
            if flat[i : i + 2] in grams:
                n = sum(1 for j in range(i, min(i + width, len(flat) - 1)) if flat[j : j + 2] in grams)
                if n > best_n:
                    best, best_n = i, n
        pos = best
    if pos < 0:
        return flat[: width - 1] + "…"
    start = max(0, min(pos - width // 3, len(flat) - width))
    out = flat[start : start + width]
    if start > 0:
        out = "…" + out[1:]
    if start + width < len(flat):
        out = out[:-1] + "…"
    return out
