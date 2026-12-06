---
id: recordings/yugure
type: recording
name: { ja: 夕暮れ, kana: ゆうぐれ, romaji: Yugure, en: null }
external_ids: { musicbrainz: 9f6e45f1-2c27-421c-839b-656e2c30111f }
work: works/yugure
version: original
version_label: null
duration: "4:47"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "4:47", sources: [ sources/up-front-works-epce-5105 ] }
      - { value: "4:51", sources: [ sources/musicbrainz-release-epce-5105 ] }
    adopted: "4:47"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%A4%95%E6%9A%AE%E3%82%8C/187155181?i=187155511" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5105, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5105, supports: [ duration ] }
updated: 2026-12-06
---
