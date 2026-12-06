---
id: recordings/beautiful-day
type: recording
name: { ja: beautiful day, kana: null, romaji: beautiful day, en: null }
external_ids: { musicbrainz: 4f69aa37-6f5f-4473-a6c2-1b8f5a0a605b }
work: works/beautiful-day
version: original
version_label: null
duration: "3:32"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: BULGE }
conflicts:
  - field: duration
    values:
      - { value: "3:32", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "3:40", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "3:32"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/beautiful-day/301603301?i=301603309" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
