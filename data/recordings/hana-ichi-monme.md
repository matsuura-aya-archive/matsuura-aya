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
sources:
  - { ref: sources/up-front-works-epce-5831, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5831, supports: [ duration ] }
updated: 2026-12-05
---
