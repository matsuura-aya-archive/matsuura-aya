---
id: recordings/hitori
type: recording
name: { ja: ひとり, kana: ひとり, romaji: Hitori, en: null }
external_ids: { musicbrainz: 0d3c9c60-8a88-4f61-a7d7-7baf0ed92ffd }
work: works/hitori
version: original
version_label: null
duration: "3:22"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/nakano-yuta, as: 中野雄太 }
conflicts:
  - field: duration
    values:
      - { value: "3:22", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "3:24", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "3:22"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%B2%E3%81%A8%E3%82%8A/205711283?i=205711555" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ duration ] }
updated: 2026-12-06
---
