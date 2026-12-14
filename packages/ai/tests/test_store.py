"""aya.sqlite を読む層と MCP サーバの道具のテスト。リポジトリの data/ を一時フォルダに書き出して使う"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import pytest

from aya_mcp.server import build_server
from aya_mcp.store import Store

ROOT = Path(__file__).resolve().parents[3]


@pytest.fixture(scope="session")
def store(tmp_path_factory: pytest.TempPathFactory) -> Store:
    out = tmp_path_factory.mktemp("export")
    subprocess.run(["node", str(ROOT / "packages/cli/src/main.ts"), "export", "--root", str(ROOT), "--out", str(out)], check=True, capture_output=True)
    return Store(out / "aya.sqlite")


def test_meta(store: Store) -> None:
    meta = store.meta()
    assert int(meta["entities"]) > 0
    assert meta["counts"]["work"] > 0


def test_search_trigram_and_short(store: Store) -> None:
    hits = store.search("桃色片想い", type="work")
    assert any(h["id"] == "works/epce-5141-1" for h in hits)
    # 2 文字以下は LIKE で引く
    assert any(h["id"] == "people/matsuura-aya" for h in store.search("亜弥", type="person"))
    # 種類を指定しないときは、出典を後ろに回す
    hits = store.search("GAM", limit=50)
    types = [h["type"] for h in hits]
    if "source" in types:
        assert all(t == "source" for t in types[types.index("source") :])


def test_search_escapes_query(store: Store) -> None:
    assert store.search('"') == [] or isinstance(store.search('"'), list)
    assert isinstance(store.search('a"b OR c'), list)
    assert isinstance(store.search("%_"), list)


def test_get_entity_has_fields_and_sources(store: Store) -> None:
    e = store.get_entity("works/epce-5141-1")
    assert e is not None
    assert e["state"] in ("verified", "partial", "unverified")
    assert e["fields"] and all("supports" in f for f in e["fields"])
    assert all(s["id"].startswith("sources/") for s in e["sources"])
    assert store.get_entity("works/no-such-work") is None


def test_unverified_entities_carry_note(store: Store) -> None:
    items = store.list_entities(state="unverified", limit=5)["items"]
    assert all(i.get("note") for i in items)


def test_list_and_count_by_date(store: Store) -> None:
    listed = store.list_entities(type="performance", date_from="2002", date_to="2002", limit=500)
    assert listed["total"] == store.count(type="performance", date_from="2002", date_to="2002")["count"]
    assert all(i["date"].lstrip("[").startswith("2002") for i in listed["items"])
    by_year = store.count(type="performance", group_by="year")["counts"]
    assert by_year["2002"] == listed["total"]
    with pytest.raises(ValueError):
        store.count(group_by="nope")


def test_timeline_excludes_sources(store: Store) -> None:
    items = store.timeline("2002-02")
    assert items and all(i["type"] != "source" for i in items)
    assert all(i["date"].lstrip("[").startswith("2002-02") for i in items)


def test_song_stats(store: Store) -> None:
    stats = store.song_stats("works/epce-5141-1")
    assert stats is not None
    perf = stats["performances"]
    assert perf["count"] > 0
    assert perf["first"]["date"] <= perf["last"]["date"]
    assert sum(perf["by_year"].values()) <= perf["count"]
    assert stats["releases"]["count"] > 0
    assert store.resolve_work("桃色片想い")[0]["id"] == "works/epce-5141-1"


def test_related(store: Store) -> None:
    r = store.related("works/epce-5141-1")
    assert r is not None
    assert all(x["type"] != "source" for x in r["refers_to"])
    assert r["referred_by_total"] >= len(r["referred_by"]) > 0


def test_search_quotes(store: Store) -> None:
    quotes = store.search_quotes(speaker="people/matsuura-aya", limit=5)
    assert quotes and all(q["speaker"] == "people/matsuura-aya" for q in quotes)
    assert all(q["type"] == "quote" for q in store.search_quotes("ライブ", limit=5))


def test_store_is_read_only(store: Store) -> None:
    with pytest.raises(Exception):
        store.db.execute("DELETE FROM entities")


@pytest.mark.anyio
async def test_server_tools(store: Store) -> None:
    server = build_server(store)
    names = {t.name for t in await server.list_tools()}
    assert {"search", "get_entity", "list_entities", "count", "timeline", "song_stats", "related", "search_quotes", "about"} <= names


def test_reopens_replaced_file(store: Store, tmp_path: Path) -> None:
    import shutil
    import sqlite3

    f = tmp_path / "aya.sqlite"
    shutil.copy(store.path, f)
    s = Store(f)
    before = s.meta()["entities"]
    # 書き出しと同じく、別のファイルを書いてから置き換える
    tmp = tmp_path / "aya.sqlite.tmp"
    shutil.copy(store.path, tmp)
    db = sqlite3.connect(tmp)
    db.execute("UPDATE meta SET value = '1' WHERE key = 'entities'")
    db.commit()
    db.close()
    tmp.rename(f)
    assert s.meta()["entities"] == "1" != before


def test_eval_questions_refer_to_existing_entities(store: Store) -> None:
    """評価の質問の正解の ID が、データにあること（データの変更で消えたら気づく）"""
    yaml = pytest.importorskip("yaml")
    questions = yaml.safe_load((ROOT / "packages/ai/eval/questions.yaml").read_text(encoding="utf-8"))
    cats = {q["category"] for q in questions}
    assert cats == {"fact", "aggregate", "context", "quote"}
    assert all(sum(q["category"] == c for q in questions) >= 10 for c in cats)
    ids = [e for q in questions for e in q.get("expect", [])] + [v for q in questions for v in q.get("tool_expect", []) if "/" in str(v)]
    missing = [i for i in ids if store.brief_of(i) is None]
    assert missing == []
