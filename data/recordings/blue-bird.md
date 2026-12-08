---
id: recordings/blue-bird
type: recording
name: { ja: blue bird, kana: null, romaji: blue bird, en: null }
external_ids: { musicbrainz: caf3e13a-b47d-47cc-bbcb-fff5714c5160 }
work: works/blue-bird
version: original
version_label: null
duration: "4:40"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/komorita-minoru, as: コモリタミノル }
conflicts:
  - field: duration
    values:
      - { value: "4:40", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:43", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:40"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/blue-bird/265261465?i=265262228" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
