---
id: recordings/chocolate-damashii
type: recording
name: { ja: チョコレート魂, kana: null, romaji: Chocolate Damashii, en: null }
external_ids: { musicbrainz: 73002353-0fcf-45bf-88c0-cd8fcd476a3c }
work: works/chocolate-damashii
version: original
version_label: null
duration: "4:54"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: 武藤聖児 }
conflicts:
  - field: duration
    values:
      - { value: "4:54", sources: [ sources/up-front-works-epce-5617 ] }
      - { value: "5:00", sources: [ sources/musicbrainz-release-epce-5617 ] }
    adopted: "4:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5617, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5617, supports: [ duration ] }
updated: 2026-12-04
---
