---
id: recordings/the-difference
type: recording
name: { ja: The Difference, kana: null, romaji: The Difference, en: null }
external_ids: { musicbrainz: 0d8ff709-4d02-4e9f-8140-319b3e2f89fa }
work: works/the-difference
version: original
version_label: null
duration: "5:15"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: "Leo.Sidran/ホーンアレンジ:" }
conflicts:
  - field: duration
    values:
      - { value: "5:15", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "5:21", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "5:15"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/the-difference/403423701?i=403423702" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ duration ] }
updated: 2026-12-06
---
