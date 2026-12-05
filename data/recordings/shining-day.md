---
id: recordings/shining-day
type: recording
name: { ja: シャイニング デイ, kana: しゃいにんぐでい, romaji: Shining Day, en: null }
external_ids: { musicbrainz: c51c413a-e46d-44b6-a79c-16307f51dee1 }
work: works/shining-day
version: original
version_label: null
duration: "4:42"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "4:42", sources: [ sources/up-front-works-epce-5292 ] }
      - { value: "4:46", sources: [ sources/musicbrainz-release-epce-5292 ] }
    adopted: "4:42"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5292, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5292, supports: [ duration ] }
updated: 2026-12-05
---
