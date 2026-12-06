---
id: recordings/yokohama-sing-a-song
type: recording
name: { ja: YOKOHAMA SING A SONG, kana: null, romaji: Yokohama Sing a Song, en: null }
external_ids: { musicbrainz: 441c4707-fe79-4b41-8fe9-be6be4bef9f6 }
work: works/yokohama-sing-a-song
version: original
version_label: null
duration: "3:43"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:43", sources: [ sources/up-front-works-epce-5191 ] }
      - { value: "3:47", sources: [ sources/musicbrainz-release-epce-5191 ] }
    adopted: "3:43"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/yokohama-sing-a-song/205880242?i=205880333" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5191, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5191, supports: [ duration ] }
updated: 2026-12-06
---
