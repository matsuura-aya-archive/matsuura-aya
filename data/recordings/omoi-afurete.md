---
id: recordings/omoi-afurete
type: recording
name: { ja: 想いあふれて, kana: おもいあふれて, romaji: Omoi Afurete, en: null }
external_ids: { musicbrainz: 29bc25f4-e39d-4188-a93d-001449b66dc2 }
work: works/omoi-afurete
version: original
version_label: null
duration: "5:08"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/nakano-yuta, as: 中野雄太 }
conflicts:
  - field: duration
    values:
      - { value: "5:08", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "5:18", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "5:08"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%83%B3%E3%81%84%E3%81%82%E3%81%B5%E3%82%8C%E3%81%A6/301603301?i=301603314" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
