---
id: recordings/tokyo-kirigirisu
type: recording
name: { ja: 東京きりぎりす, kana: null, romaji: Tokyo Kirigirisu, en: null }
external_ids: { musicbrainz: c93ef619-160d-49f6-95e1-1a33aebee5d3 }
work: works/tokyo-kirigirisu
version: original
version_label: null
duration: "4:00"
artist_credit:
  text: 前田有紀
  parts:
    - { ref: people/maeda-yuki, as: 前田有紀 }
credits:
  - { role: arranger, as: 竜崎孝路 }
  - { role: arranger, as: 金沢重徳 }
conflicts:
  - field: duration
    values:
      - { value: "4:00", sources: [ sources/up-front-works-epce-5227 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epce-5227 ] }
    adopted: "4:00"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5227, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5227, supports: [ duration ] }
updated: 2026-12-09
---
