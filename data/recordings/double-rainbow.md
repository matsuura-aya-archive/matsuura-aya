---
id: recordings/double-rainbow
type: recording
name: { ja: ダブル レインボウ, kana: だぶるれいんぼう, romaji: Double Rainbow, en: null }
external_ids: { musicbrainz: 945f3af8-4c35-4398-a015-3852a9ff6a1f }
work: works/double-rainbow
version: original
version_label: null
duration: "4:38"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/oka-naoki, as: 岡ナオキ }
conflicts:
  - field: duration
    values:
      - { value: "4:38", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:41", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:38"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%80%E3%83%96%E3%83%AB-%E3%83%AC%E3%82%A4%E3%83%B3%E3%83%9C%E3%82%A6/265261465?i=265262167" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
