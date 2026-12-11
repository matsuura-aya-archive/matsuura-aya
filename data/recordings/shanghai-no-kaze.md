---
id: recordings/shanghai-no-kaze
type: recording
name: { ja: 上海の風, kana: null, romaji: Shanghai no kaze, en: null }
external_ids: { musicbrainz: b17f04b0-9e2a-476b-a52a-9c5f9ee58b2a }
work: works/shanghai-no-kaze
version: original
version_label: null
duration: "4:41"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:41", sources: [ sources/up-front-works-epce-5066 ] }
      - { value: "4:45", sources: [ sources/musicbrainz-release-epce-5066 ] }
    adopted: "4:41"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5066, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5066, supports: [ duration ] }
updated: 2026-12-11
---
