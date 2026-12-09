---
id: recordings/shabondama
type: recording
name: { ja: シャボン玉, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 85499dce-68e9-428d-a823-e0d277a9933f }
work: works/shabondama
version: original
version_label: null
duration: "1:48"
artist_credit:
  text: 新垣里沙、平家みちよ
  parts:
    - { as: 新垣里沙、平家みちよ }
credits:
  - { role: arranger, ref: people/kumada-yutaka, as: 熊田豊 }
conflicts:
  - field: duration
    values:
      - { value: "1:48", sources: [ sources/up-front-works-pkcp-5003 ] }
      - { value: "1:50", sources: [ sources/musicbrainz-release-pkcp-5003 ] }
    adopted: "1:48"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5003, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5003, supports: [ duration ] }
updated: 2026-12-09
---
