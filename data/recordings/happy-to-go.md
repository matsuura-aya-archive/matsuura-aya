---
id: recordings/happy-to-go
type: recording
name: { ja: HAPPY TO GO!, kana: null, romaji: HAPPY TO GO!, en: null }
external_ids: { musicbrainz: b92ee774-5a5b-415e-9926-de612964dd6a }
work: works/happy-to-go
version: original
version_label: null
duration: "4:36"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/komorita-minoru, as: コモリタミノル }
conflicts:
  - field: duration
    values:
      - { value: "4:36", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:40", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:36"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/happy-to-go/265261465?i=265262007" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
