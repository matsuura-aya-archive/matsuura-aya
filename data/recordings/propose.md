---
id: recordings/propose
type: recording
name: { ja: プロポーズ, kana: null, romaji: Propose, en: null }
external_ids: { musicbrainz: 25a14a24-16b7-48de-b705-12c12c2904a8 }
work: works/propose
version: original
version_label: null
duration: "4:02"
artist_credit:
  text: 平家みちよ
  parts:
    - { ref: people/heike-michiyo, as: 平家みちよ }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:02", sources: [ sources/up-front-works-epce-5122 ] }
      - { value: "4:04", sources: [ sources/musicbrainz-release-epce-5122 ] }
    adopted: "4:02"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5122, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5122, supports: [ duration ] }
updated: 2026-12-09
---
