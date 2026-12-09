# データの書き方

`data/` の書き方の規約。判断の基準は [出典](SOURCE-POLICY.md)、[私生活](PRIVACY-POLICY.md)、[権利](COPYRIGHT-POLICY.md) の各方針にあり、ここでは書き方だけを決める。
（根拠: PLAN §5、ADR 0001、ADR 0002）

## 1. ファイルと ID

- 1 つの実体を 1 つのファイルにする。`pnpm aya new <種類> <スラッグ>` で雛形から作る
- ID は `種類/スラッグ` で、ファイルは `data/<種類>/<スラッグ>.md`
- スラッグは ASCII の小文字ケバブケース。公式のローマ字を優先し、なければ長音を省いたヘボン式（とうきょう → `tokyo`）
- 同名のものは区別子を付ける（`-limited`、`-2003` など）
- 楽曲・音源・作品で、公式か MusicBrainz のローマ字がなく、題名もラテン文字でないものは、取り込みでも手で作るときも品番を ID にする（作品 `release-groups/epbe-5108`、楽曲 `works/epce-5440-2`。盤がなければ `works/<公演の ID>-<曲順>`。D-026）。同じ曲の版の表記のない別の録音は「曲＋作品」にする（`recordings/oshare-naked-songs`。D-027）
- 公演は `YYYY-MM-DD-<会場>`。同じ日に同じ会場で 2 回以上あるときは、開演の順に `-1`、`-2` を付け、`slot` に開演時刻を `19:00 開演` の形で書く（D-068）。番組の回は `YYYY-MM-DD-<番組のスラッグ>`
- 一度公開した ID は変えない。改名するときは、新しいファイルの `redirects` に旧 ID を入れ、参照をすべて新しい ID に直す

## 2. 名前と表記

- `name.ja` は公式どおりに書く。記号（♡ など）も残す
- 記号を除いた表記や、よく使われる別表記は `aliases` に入れる
- `name.kana` はひらがな、`name.romaji` は §1 の規則で書く
- 名義（`artist_credit`）は、クレジットの表記どおりに `text` に書き、`parts` で人物・グループに結び付ける。`parts` の `as` と `join` をつなぐと `text` になるようにする
- YAML で、値に `: `、`#`、`{`、`[`、`"` を含むとき、または `[` `{` `*` `&` `!` `%` `@` で始まるときは、値全体を `"` で囲む（出典の題名、説明文に多い）。`aya new --name` で作ると、題名は引用符付きになる。読み込めないファイルがあると、`aya validate` はそれを参照する項目ごとに「参照先が読み込めない」を 1 件出す

## 3. 日付

- `YYYY-MM-DD` を基本にする。分からなければ `YYYY-MM`、`YYYY` と精度を落とす
- 不確実なら末尾に `?`、範囲は `/`、開いた側は `..`（`2001-04/..`）
- 期間のうちのどれか 1 日だが、どの日か分からないときは `[2002-07-13..2002-07-28]` と書く。YAML では引用符で囲む（`date: "[2002-07-13..2002-07-28]"`）。ツアーのどの回を収めたか分からない映像作品などで使う（D-011）
- 期間（`periods`、`affiliations` など）の終わりが出典で確かめられないときは、`to` を空にする。空の `to` は「継続中、または分からない」を意味する。活動の休止などは、期間を区切らずに出来事（milestone）として記録する（D-017）
- 意味の違う日付はフィールドを分ける（放送日 `date` と収録日 `recorded` など）
- `updated` には、そのファイルを最後に変えた日を書く

## 4. 出典と `supports`

- `sources[]` の各出典に、支える項目のパスを `supports` に書く。出典の実体は `data/sources/` に作る
- 値のある項目には、すべて出典が要る。要らないのは、ID、`aliases`、`external_ids`、配信や公式のリンク、`tier`、`related`、`reflected`、`reported_only`、読みとローマ字、`note`、`updated` だけ
- 本文（`---` の後の Markdown）も項目で、パスは `body`

### パスの書き方

| 書き方 | 意味 |
|---|---|
| `release_date` | その項目 |
| `name` | `name.ja` など、その下の項目すべて |
| `tracks` | 全トラックのすべての項目 |
| `tracks[3]` | 3 曲目のすべての項目（2 枚目なら `tracks[2.3]`） |
| `tracks[*].credits` | 全トラックのクレジット |
| `credits[lyricist]` | 作詞のクレジット（同じ役割が複数あれば全員） |
| `setlist[5].performers` | 曲順 5 番の歌唱メンバー |

配列の項目は、添字ではなく次の鍵で指す。鍵のない配列（`aliases`、`performers` など）は、配列全体で 1 つの項目になる。

| 配列 | 鍵 |
|---|---|
| `tracks`、`chapters` | `no`（2 枚目以降は `disc.no`） |
| `setlist` | `order` |
| `members` | `person` |
| `credits` | `role` |
| `chart` | `chart` |
| `affiliations` | `organization` |
| `relations` | `kind` |
| `tie_ups` | `production` |
| `schedule` | `as_of` |

曲順に漏れていた曲を見つけて `order` を振り直したときは、`supports` と章の参照（`performances/…#<order>`）も直す。`aya validate` は、値のない項目を指すパスと、存在しない `#<order>` を誤りにする。

## 5. 食い違い

出典同士で値が違うときは、片方を捨てずに `conflicts` に書く。

```yaml
conflicts:
  - field: release_date
    values:
      - { value: 2001-09-05, sources: [sources/up-front-works-xxxx] }
      - { value: 2001-09-06, sources: [sources/wikipedia-xxxx] }
    adopted: 2001-09-05
    reason: 当時の公式ページの記載を採る
```

- `adopted`（採用した値）と `reason`（理由）の両方があれば解決済みとみなし、採用した値の出典で状態が決まる。サイトには食い違いがあった旨と理由を添える（DECISIONS の D-005）
- どちらかがなければ「食い違いあり」になり、ユーザーの判断を待つ
- 項目の値は `adopted` と同じにする

## 6. 確認状態

手で書かない。`aya queue` で、確認済みでない項目を一覧にできる。

| 状態 | 条件 |
|---|---|
| 確認済み | 信頼度 A か B の出典が支える |
| 未確認 | C か D の出典しかない |
| 食い違いあり | 解決していない `conflicts` がある |
| 出典なし | `aya validate` の誤り |

- 実体全体は、出典が必須の項目がすべて確認済みなら「確認済み」、一部なら「一部が未確認」
- 出典が必須の項目すべてを現物（`kind: physical`）の出典が支えたときだけ「現物で確認済み」と示す（D-006）
- 信頼度 D の出典は、`d_reason` に例外とする理由を書いたときだけ使える。支える項目は未確認と同じ扱いで、PR は必ず「要確認」になる（D-007）

## 7. 本文の文体

- 敬称なし、だ・である調（事典風）。評価や推測の言葉を足さない
- 報道でしか確認できない事実は「〜と報じられた」と書く（[私生活の方針](PRIVACY-POLICY.md) §4）
- 発言は要旨を自分の文章で書き、引用は `quotes` に分ける（100 字以下で、要旨より短く）
- 歌詞は書かない。正規の歌詞サイトへのリンク（`lyrics_url`）だけにする

## 8. 映像作品と公演の対応

- 映像作品の章（`release` の `chapters`）から、公演の曲順を `performances/<スラッグ>#<order>` で指す
- 曲順の各曲には、歌唱メンバー（`performers`）を松浦だけの曲も含めて全曲書く。空は「分からない」を意味する（D-020）
- 章の長さ（`duration`、`m:ss`）は、公式の収録内容などに載っていれば書く（D-021）
- 「全員」と書かれた曲は、`performers` に公演の出演者を全部並べる。「V.A.」など誰か分からなければ空にして `note` に残す（D-023）
- 中の曲が分からないメドレーは、`work` の代わりに `title` だけの項目にして曲順に入れる（D-022）
- 公演の `setlist_basis` に曲順の根拠を書く。実際の曲順が分かれば `complete`、映像作品の章の順なら `video`（D-024）
- 公演の `video` には、その公演を収めた盤を書く。どの章にも指されない曲順の項目が、映像化でカットされた曲になる（`setlist_basis: complete` の公演でだけ計算で出す）

## 9. コミットと PR

- コミットは Conventional Commits の形で、本文の末尾に来歴を書く（PLAN §10.11）。`main` には PR の題と本文で squash されるので、**PR の本文の末尾にも同じ来歴を書く**

```
AI-Model: <使ったモデル>
Agent-Version: Claude Code <版>
Skill: <使ったスキル>
Task: #<Issue の番号>
```

- PR の本文には、事実ごとに出典と根拠の要約と、`pnpm aya classify --base main` の判定を書く

## 10. 盤

- トラックは、登録済みの音源を `recording` で指す。音源が未登録なら楽曲を `work` で、楽曲も未登録なら曲名を `title` で書く。`recording` を書いたら `work` は書かない（楽曲は音源の側に書く。D-018）
- `price` は税抜（本体価格）にする。発売時の公式の表記は `price_at_release` に残す（D-019）
- 版の表記のない別の録音（MusicBrainz で別の音源）は `version: other`、`version_label` は空にし、`version` の根拠を MusicBrainz にする（D-027）
- 曲の長さなどが公式と他の出典で食い違うときは、`conflicts` に両方を残し、公式（信頼度 A）の値を採る

## 11. 番組

- 放送枠は `schedule` に時期ごとに書く。`as_of` はその枠だと出典で分かる日、`days` は曜日（`mon`〜`sun`）、`time` は `HH:MM-HH:MM`（深夜は `24:35` のように 24 時を超えて書く）（D-025）
- `matsuura_role` には役割だけを書く。放送枠や時期を混ぜない
- 回ごとの記録（appearance）がなくても、番組の実体を先に作ってよい（D-025）
