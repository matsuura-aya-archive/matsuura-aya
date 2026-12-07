---
id: recordings/anata-ni-deaete
type: recording
name: { ja: あなたに出逢えて, kana: あなたにであえて, romaji: Anata ni Deaete, en: null }
external_ids: { musicbrainz: 554ac893-c00d-49b9-8574-df4599e6b5af }
work: works/anata-ni-deaete
version: original
version_label: null
duration: "3:25"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/ueno-keiichi, as: 上野圭市 }
conflicts:
  - field: duration
    values:
      - { value: "3:25", sources: [ sources/up-front-works-epce-5495 ] }
      - { value: "3:29", sources: [ sources/musicbrainz-release-epce-5495 ] }
    adopted: "3:25"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%82%E3%81%AA%E3%81%9F%E3%81%AB%E5%87%BA%E9%80%A2%E3%81%88%E3%81%A6/261040608?i=261040733" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5495, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5495, supports: [ duration ] }
updated: 2026-12-06
---
