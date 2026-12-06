---
id: release-groups/precious-days
type: release-group
name: { ja: Precious Days, kana: null, romaji: Precious Days, en: null }
kind: album
artist_credit:
  text: 竹内まりや
  parts:
    - { ref: people/takeuchi-mariya, as: 竹内まりや }
first_release_date: 2024-10-23
conflicts:
  - field: first_release_date
    values:
      - { value: 2024-10-16, sources: [sources/natalie-music-581770] }
      - { value: 2024-10-23, sources: [sources/discogs-release-32178135] }
    adopted: 2024-10-23
    reason: 2024-07 の発表記事の本文は 10 月 16 日とするが、同じ記事の関連商品の欄と Discogs はどちらも 10 月 23 日発売とする
series_number: 12
sources:
  - { ref: sources/natalie-music-581770, supports: [name, kind, artist_credit, first_release_date, series_number] }
  - { ref: sources/discogs-release-32178135, supports: [first_release_date] }
updated: 2026-12-06
---
