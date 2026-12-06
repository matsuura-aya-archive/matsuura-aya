---
id: recordings/feel-your-groove
type: recording
name: { ja: Feel Your Groove, kana: null, romaji: Feel Your Groove, en: null }
external_ids: { musicbrainz: 6a81c357-f7a2-4cde-993c-20e5d87b1f90 }
work: works/feel-your-groove
version: original
version_label: null
duration: "3:40"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/ichikawa-jun, as: 市川淳 }
conflicts:
  - field: duration
    values:
      - { value: "3:40", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "3:41", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "3:40"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/feel-your-groove/205711283?i=205711285" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ duration ] }
updated: 2026-12-06
---
