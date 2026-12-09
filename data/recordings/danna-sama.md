---
id: recordings/danna-sama
type: recording
name: { ja: だんな様, kana: null, romaji: Danna Sama, en: null }
external_ids: { musicbrainz: fed65a37-67fb-45a4-8b2d-80be651cf59c }
work: works/danna-sama
version: original
version_label: null
duration: "5:04"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, ref: people/asai-yasuo, as: 朝井泰生 }
conflicts:
  - field: duration
    values:
      - { value: "5:04", sources: [ sources/up-front-works-epce-5500 ] }
      - { value: "5:07", sources: [ sources/musicbrainz-release-epce-5500 ] }
    adopted: "5:04"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5500, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5500, supports: [ duration ] }
updated: 2026-12-09
---
