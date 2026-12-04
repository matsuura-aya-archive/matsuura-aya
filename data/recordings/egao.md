---
id: recordings/egao
type: recording
name: { ja: 笑顔, kana: null, romaji: Egao, en: null }
external_ids: { musicbrainz: 74133aca-6582-48d6-9e6f-b572b3f6aa89 }
work: works/egao
version: original
version_label: null
duration: "5:45"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/oka-naoki, as: 岡ナオキ }
conflicts:
  - field: duration
    values:
      - { value: "5:45", sources: [ sources/up-front-works-epce-5495 ] }
      - { value: "5:48", sources: [ sources/musicbrainz-release-epce-5495 ] }
    adopted: "5:45"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5495, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5495, supports: [ duration ] }
updated: 2026-12-04
---
