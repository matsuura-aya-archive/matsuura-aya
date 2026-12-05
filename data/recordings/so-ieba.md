---
id: recordings/so-ieba
type: recording
name: { ja: そう言えば, kana: そういえば, romaji: So Ieba, en: null }
external_ids: { musicbrainz: f86e2c9a-b0d0-4720-b131-3204bb56feda }
work: works/so-ieba
version: original
version_label: null
duration: "4:05"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: 鈴木俊介/ストリングスアレンジ:村山達哉 }
conflicts:
  - field: duration
    values:
      - { value: "4:05", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:07", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:05"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-05
---
