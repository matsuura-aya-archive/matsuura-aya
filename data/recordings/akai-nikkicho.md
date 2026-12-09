---
id: recordings/akai-nikkicho
type: recording
name: { ja: 赤い日記帳, kana: null, romaji: Akai Nikkicho, en: null }
external_ids: { musicbrainz: b253b5af-16f5-412c-a795-709845f647aa }
work: works/akai-nikkicho
version: original
version_label: null
duration: "4:43"
artist_credit:
  text: あか組4
  parts:
    - { as: あか組4 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:43", sources: [ sources/up-front-works-epde-1073 ] }
      - { value: "4:47", sources: [ sources/musicbrainz-release-epde-1073 ] }
    adopted: "4:43"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1073, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1073, supports: [ duration ] }
updated: 2026-12-09
---
