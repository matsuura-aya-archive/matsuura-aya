---
id: recordings/massara-blue-jeans
type: recording
name: { ja: まっさらブルージンズ, kana: null, romaji: Massara Blue Jeans, en: null }
external_ids: { musicbrainz: 3456a339-a2cb-4520-a1b6-50607514c277 }
work: works/massara-blue-jeans
version: original
version_label: null
duration: "4:04"
artist_credit:
  text: ℃-ute
  parts:
    - { ref: groups/c-ute, as: ℃-ute }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:04", sources: [ sources/up-front-works-tgcs-3334 ] }
      - { value: "4:08", sources: [ sources/musicbrainz-release-tgcs-3334 ] }
    adopted: "4:04"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-tgcs-3334, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-tgcs-3334, supports: [ duration ] }
updated: 2026-12-11
---
