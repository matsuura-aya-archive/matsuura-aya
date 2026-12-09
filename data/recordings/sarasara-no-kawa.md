---
id: recordings/sarasara-no-kawa
type: recording
name: { ja: さらさらの川, kana: null, romaji: Sarasara no Kawa, en: null }
external_ids: { musicbrainz: 01dbde0a-eb35-4e28-9250-b0eecb25f7fe }
work: works/sarasara-no-kawa
version: original
version_label: null
duration: "4:21"
artist_credit:
  text: 前田有紀
  parts:
    - { ref: people/maeda-yuki, as: 前田有紀 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:21", sources: [ sources/up-front-works-epce-5252 ] }
      - { value: "4:24", sources: [ sources/musicbrainz-release-epce-5252 ] }
    adopted: "4:21"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5252, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5252, supports: [ duration ] }
updated: 2026-12-09
---
