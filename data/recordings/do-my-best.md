---
id: recordings/do-my-best
type: recording
name: { ja: DO MY BEST, kana: null, romaji: Do My Best, en: null }
external_ids: { musicbrainz: 66accbdd-b6d4-42ec-b069-a40efd4603d3 }
work: works/do-my-best
version: original
version_label: null
duration: "4:25"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:25", sources: [ sources/up-front-works-epce-5270 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-epce-5270 ] }
    adopted: "4:25"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5270, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5270, supports: [ duration ] }
updated: 2026-12-09
---
