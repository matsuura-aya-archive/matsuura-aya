---
id: recordings/futari-osaka
type: recording
name: { ja: ふたり大阪, kana: ふたりおおさか, romaji: Futari Osaka, en: null }
external_ids: { musicbrainz: 3a037516-eef9-49a0-868e-ae62f5656b3d }
work: works/futari-osaka
version: original
version_label: null
duration: "4:37"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/doi-manao, as: 土肥真生 }
conflicts:
  - field: duration
    values:
      - { value: "4:37", sources: [ sources/up-front-works-epce-5831 ] }
      - { value: "4:42", sources: [ sources/musicbrainz-release-epce-5831 ] }
    adopted: "4:37"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5831, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5831, supports: [ duration ] }
updated: 2026-12-05
---
