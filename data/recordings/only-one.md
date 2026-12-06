---
id: recordings/only-one
type: recording
name: { ja: only one, kana: null, romaji: only one, en: null }
external_ids: { musicbrainz: 13c7ff39-92d0-43bb-a538-74ddc6e69be1 }
work: works/only-one
version: original
version_label: null
duration: "5:04"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "5:04", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "5:11", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "5:04"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/only-one/403423701?i=403423712" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ duration ] }
updated: 2026-12-06
---
