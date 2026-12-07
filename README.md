# 松浦亜弥 非公式情報アーカイブ

松浦亜弥に関する情報を、出典付きで網羅的に記録・閲覧・保存・管理するためのリポジトリです。

> ファンによる非公式の記録であり、本人・所属事務所とは無関係です。

## 状態

公開の前に、音楽のデータを深めています（Phase 2.5。公開は Phase 3）。計画は `docs/PLAN.md` にあります。

## 構成

- `data/`: 正本。Markdown と YAML frontmatter で書き、スキーマで検証する
- `packages/`: スキーマ、CLI、取り込み、サイト、AI 連携
- `docs/`: 計画、方針、ADR
- `ops/`: 実行環境の再構築と定期処理

## ライセンス

| 対象 | ライセンス | ファイル |
|---|---|---|
| データ（`data/` と生成した JSON・SQLite） | CC0 1.0 | [`LICENSE-DATA`](LICENSE-DATA) |
| 文章（サイトと `docs/` の文章） | CC BY 4.0 | [`LICENSE-CONTENT`](LICENSE-CONTENT) |
| コード | MIT | [`LICENSE`](LICENSE) |

画像・音声・映像・歌詞は収録しません。

## 削除・訂正の要請

[`CONTACT.md`](CONTACT.md) を参照してください。
