---
id: recordings/give-me-up
type: recording
name: { ja: Give Me Up, kana: null, romaji: Give Me Up, en: null }
external_ids: { musicbrainz: 563718b5-4c92-4f9b-b3bb-36c0f17a60a8 }
work: works/give-me-up
version: original
version_label: null
duration: "4:14"
artist_credit:
  text: W
  parts:
    - { ref: groups/w, as: W }
credits:
  - { role: arranger, as: ラフ＆ピース }
conflicts:
  - field: duration
    values:
      - { value: "4:14", sources: [ sources/up-front-works-epce-5289 ] }
      - { value: "4:16", sources: [ sources/musicbrainz-release-epce-5289 ] }
    adopted: "4:14"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5289, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5289, supports: [ duration ] }
updated: 2026-12-09
---
