# packages/ai

松浦亜弥 非公式情報アーカイブの MCP サーバ（ADR 0008 §2）と、公開・非公開のベクトル索引（§3）。`aya export` が作る `aya.sqlite` を読み取り専用で引く。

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

vm-lab では `aya-mcp.service`（ops/vm-lab/README）が HTTP で常駐し、Claude Code・T3 はユーザーの設定でそこにつなぐ（`claude mcp add --scope user --transport http aya http://<tailnet のアドレス>:8765/mcp`。`setup.sh` が行う）。埋め込みのモデルでメモリを約 900 MB 使うので、vm-lab ではセッションごとに stdio で起動しない。

ほかの機械で stdio で使うときの例（`.mcp.json`）:

```json
{ "mcpServers": { "aya": { "command": "uv", "args": ["run", "--directory", "packages/ai", "python", "-m", "aya_mcp"] } } }
```

## ベクトル索引（意味の検索）

`uv sync --group rag` で埋め込みの依存（CPU 版の PyTorch、sentence-transformers、sqlite-vec、pypdf。約 1.3 GB）を入れる。モデルは Ruri v3 130m（初回に Hugging Face から約 500 MB を取る）。

```sh
cd packages/ai
uv run python -m aya_mcp.index public    # dist/export/aya-vec.sqlite（実体ごとの文章）
uv run python -m aya_mcp.index private   # 非公開領域の index/private-vec.sqlite（保存した出典の本文）
```

- どちらも、変わった文書だけを読み直し、新しい文章の塊だけを埋め込む。消えた文書の塊は消す。途中で止めても、次の実行で続きから作る
- 非公開の索引は、非公開領域（`/media/recordings/matsuura-aya-private`。環境変数 `AYA_PRIVATE_ROOT`）の外には書かない。`sources/` の HTML・テキスト・PDF・wikitext と、`research/` の取ってきた資料（HTML・PDF・wikitext）を読む。`research/` の作業のメモ（Markdown、テキスト、JSON）は入れない。`_` で始まるフォルダ（MusicBrainz のキャッシュ）も入れない
- 非公開の索引から MCP が返すのは、出典の ID、信頼度、ファイルの場所、100 字以下の抜き出しだけ。本文を丸ごと返さない
- サーバは索引を、初めて意味の検索をするときに開く（モデルの読み込みに数十秒）。`--vec`、`--private-vec` で場所を変え、`--no-private` で非公開の索引を使わない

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
| `search_quotes` | 発言 | `scope=public`（既定）は登録した発言の要旨・抜き出し・場面。`private` は保存した出典の本文の文字列の一致（100 字以下の抜き出し）。`all` は両方 |
| `semantic_search` | 事実の検索・発言 | 意味の近さで探す。`scope` は `search_quotes` と同じ。`type` で公開の実体の種類を絞る |
| `about` | — | データの版と件数 |

確認状態は `aya export` が packages/schema で計算した値で、ここでは計算し直さない（ADR 0002）。

## テスト

```sh
cd packages/ai && uv run pytest      # ベクトル索引のテストは rag の依存の組がないと飛ばす
```

## 評価

[`eval/questions.yaml`](eval/questions.yaml) に、4 類型（事実の検索、集計・統計、文脈・解説、発言・エピソード）ごとに 10 問ずつ、質問と正解の実体の ID を置く（ADR 0008 §5）。質問はユーザーが足してよい。

```sh
cd packages/ai
uv run python -m eval.run                                           # 意味の検索の再現率（上位 5 件）と、道具の結果
uv run python -m eval.run --vec <索引> --label <名前> --out ../../docs/eval/<日付>.md
```

- 意味の検索は、質問をそのまま `semantic_search`（公開）に渡し、正解の ID が上位 5 件に入る割合を測る。集計の質問は道具（`song_stats`、`timeline` など）で答えるもので、意味の検索の値は低くてよい
- 正解の ID がデータから消えると、`uv run pytest` が落ちる
- 結果は `docs/eval/` に残す
