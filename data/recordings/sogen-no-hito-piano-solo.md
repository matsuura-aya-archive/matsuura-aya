---
id: recordings/sogen-no-hito-piano-solo
type: recording
name: { ja: 草原の人(Piano Solo), kana: null, romaji: Sogen no Hito (piano solo), en: null }
external_ids: { musicbrainz: 43672929-5347-4af5-9f89-d184af2fe1eb }
work: works/sogen-no-hito-piano-solo
version: original
version_label: null
duration: "1:50"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "1:50", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:53", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-04
---
