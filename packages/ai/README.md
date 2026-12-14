# packages/ai

松浦亜弥 非公式情報アーカイブの MCP サーバ（ADR 0008 §2）。`aya export` が作る `aya.sqlite` を読み取り専用で引く。

## 準備

```sh
pnpm aya export                      # dist/export/aya.sqlite を作る（データを変えたら作り直す）
cd packages/ai && uv sync            # MCP サーバだけ。埋め込み（RAG）も使うなら uv sync --group rag
```

## 動かし方

- stdio（vm-lab の Claude Code・T3）: `uv run --directory packages/ai python -m aya_mcp`
- streamable HTTP（tailnet の中の他の端末）: `uv run --directory packages/ai python -m aya_mcp --transport streamable-http --host <tailnet のアドレス> --port 8765 --allowed-host <tailnet の名前>:8765`
  - 0.0.0.0 では待ち受けない（tailnet の外に出さない。D-133）。Host ヘッダは `--allowed-host` に書いた名前だけを受ける
- `aya.sqlite` の場所は `--db` か環境変数 `AYA_DB` で変えられる（既定は `dist/export/aya.sqlite`）

Claude Code に足すときの例（`.mcp.json`）:

```json
{ "mcpServers": { "aya": { "command": "uv", "args": ["run", "--directory", "packages/ai", "python", "-m", "aya_mcp"] } } }
```

## 道具

| 道具 | 類型 | 内容 |
|---|---|---|
| `search` | 事実の検索 | 名前・項目・本文の部分一致（3 文字以上は FTS5 の trigram、2 文字以下は LIKE） |
| `get_entity` | 事実の検索 | 実体 1 件の全項目、本文、項目ごとの確認状態と出典、注意（caveats） |
| `list_entities` | 事実の検索 | 種類・期間・確認状態で日付順に並べる |
| `count` | 集計 | 件数。年・種類・状態・区分（kind）ごとにも数える |
| `timeline` | 集計 | 期間の出来事を日付順に並べる |
| `song_stats` | 集計 | 楽曲の歌唱回数・初披露・最後の歌唱・年ごとの回数・音源・収録盤（`song_uses`。packages/schema の `matsuuraSongUses`） |
| `related` | 文脈 | 実体が参照するものと、実体を参照するもの |
| `search_quotes` | 発言 | 発言の要旨・抜き出し・場面。今は公開データだけ（非公開の本文は §3 で足す） |
| `about` | — | データの版と件数 |

確認状態は `aya export` が packages/schema で計算した値で、ここでは計算し直さない（ADR 0002）。

## テスト

```sh
cd packages/ai && uv run pytest
```
