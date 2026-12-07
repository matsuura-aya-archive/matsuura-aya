---
id: recordings/sayonara
type: recording
name: { ja: さようなら, kana: さようなら, romaji: Sayonara, en: null }
external_ids: { musicbrainz: adf37986-ad45-4bc6-b24b-02bb96cd87e3 }
work: works/sayonara
version: original
version_label: null
duration: "1:16"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "1:16", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:19", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:16"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
