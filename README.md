# 松浦亜弥 非公式情報アーカイブ

松浦亜弥に関する情報を、出典付きで網羅的に記録・閲覧・保存・管理するためのリポジトリです。

> ファンによる非公式の記録であり、本人・所属事務所とは無関係です。

## 見る・使う

- サイト: https://matsuura-aya.matsu-archive.workers.dev/
- データ: `data/` の Markdown と YAML。JSON と SQLite にまとめたものは、毎月の [Releases](https://github.com/matsuura-aya-archive/matsuura-aya/releases) で配布します。確認済みでない項目も、確認状態を付けて収録しています
- 調べものと更新は主に AI（Claude）が行い、運営者が確かめています。計画は `docs/PLAN.md`、判断の記録は `docs/DECISIONS.md` にあります

## 情報の提供と誤りの報告

[Issue](https://github.com/matsuura-aya-archive/matsuura-aya/issues/new/choose) で受け付けています。出典（URL、資料名とページなど）を添えてください。

このリポジトリは、作業用の非公開リポジトリからの写しです。Pull Request は取り込めないので、直したい箇所も Issue で教えてください。文書やコミットに出てくる「#」や「No.」の付いた番号は、作業用のリポジトリのもので、ここの Issue とは関係ありません。

## 構成

- `data/`: 正本。Markdown と YAML frontmatter で書き、スキーマで検証する
- `packages/`: スキーマ、CLI、取り込み、サイト、AI 連携
- `docs/`: 計画、方針、ADR
- `ops/`: 実行環境の再構築と定期処理

## ライセンス

| 対象 | ライセンス | ファイル |
|---|---|---|
| データ（`data/` と生成した JSON・SQLite） | CC0 1.0 | [`LICENSE-DATA`](LICENSE-DATA) |
| データのうち、国立国会図書館の書誌に由来する項目 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 下の説明 |
| 文章（サイトと `docs/` の文章） | CC BY 4.0 | [`LICENSE-CONTENT`](LICENSE-CONTENT) |
| コード | MIT | [`LICENSE`](LICENSE) |

画像・音声・映像・歌詞は収録しません。

出版物のデータの一部は、[国立国会図書館サーチ](https://ndlsearch.ndl.go.jp/)の API で取得した国立国会図書館の書誌データに由来します。`license: CC-BY-4.0` のある出典（`data/sources/ndl-*.md`）の `supports` に挙がっている項目がこれに当たり、CC0 ではなく CC BY 4.0 で配布します。使うときは国立国会図書館の表示が必要です。

## 削除・訂正の要請

[`CONTACT.md`](CONTACT.md) を参照してください。
