---
id: recordings/hana-ichi-monme
type: recording
name: { ja: 花いちもんめ, kana: はないちもんめ, romaji: Hana Ichi Monme, en: null }
external_ids: { musicbrainz: aed316ed-da58-4dee-b185-fd2a75a67565 }
work: works/hana-ichi-monme
version: original
version_label: null
duration: "4:25"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: たいせい }
conflicts:
  - field: duration
    values:
      - { value: "4:25", sources: [ sources/up-front-works-epce-5831 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-epce-5831 ] }
    adopted: "4:25"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E8%8A%B1%E3%81%84%E3%81%A1%E3%82%82%E3%82%93%E3%82%81/487503584?i=487503739" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5831, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5831, supports: [ duration ] }
updated: 2026-12-06
---
