---
id: recordings/date-biyori
type: recording
name: { ja: デート日和, kana: でーとびより, romaji: Date Biyori, en: null }
external_ids: { musicbrainz: 4b833227-70c6-495c-9bcb-393cc15e4bed }
work: works/date-biyori
version: original
version_label: null
duration: "3:01"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:01", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "3:04", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "3:01"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%87%E3%83%BC%E3%83%88%E6%97%A5%E5%92%8C/193327549?i=193329464" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
