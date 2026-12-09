---
id: recordings/odore-morning-curry
type: recording
name: { ja: 踊れ!モーニングカレー, kana: null, romaji: Odore! Morning Curry, en: null }
external_ids: { musicbrainz: aa515373-1db4-4a4d-b257-c32c0f39c4c5 }
work: works/odore-morning-curry
version: original
version_label: null
duration: "3:47"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:47", sources: [ sources/up-front-works-epce-5433 ] }
      - { value: "3:50", sources: [ sources/musicbrainz-release-epce-5433 ] }
    adopted: "3:47"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5433, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5433, supports: [ duration ] }
updated: 2026-12-09
---
