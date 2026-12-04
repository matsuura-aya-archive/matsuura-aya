---
id: recordings/oshare
type: recording
name: { ja: オシャレ！, kana: null, romaji: Oshare!, en: null }
external_ids: { musicbrainz: 38019a21-6572-43b2-8843-4a3318be0c42 }
work: works/oshare
version: original
version_label: null
duration: "4:50"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:50", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-04
---
