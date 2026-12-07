---
id: recordings/todai
type: recording
name: { ja: 灯台, kana: とうだい, romaji: Todai, en: null }
external_ids: { musicbrainz: f95ad4b8-ac7f-4e08-90ea-5430c3065589 }
work: works/todai
version: original
version_label: null
duration: "4:23"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kobayashi-tateki, as: 小林建樹 }
conflicts:
  - field: duration
    values:
      - { value: "4:23", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:28", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:23"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%81%AF%E5%8F%B0/265261465?i=265262346" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
