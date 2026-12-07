---
id: recordings/soulmate
type: recording
name: { ja: ソウルメイト, kana: そうるめいと, romaji: Soulmate, en: null }
external_ids: { musicbrainz: bc454921-bdf8-4107-8d05-980336864a51 }
work: works/soulmate
version: original
version_label: null
duration: "5:07"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yasuoka-yoichiro, as: 安岡洋一郎 }
conflicts:
  - field: duration
    values:
      - { value: "5:07", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "5:12", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "5:07"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%82%BD%E3%82%A6%E3%83%AB%E3%83%A1%E3%82%A4%E3%83%88/265261465?i=265262057" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
