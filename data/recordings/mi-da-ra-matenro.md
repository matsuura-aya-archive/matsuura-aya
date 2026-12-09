---
id: recordings/mi-da-ra-matenro
type: recording
name: { ja: MI DA RA 摩天楼, kana: null, romaji: MI DA RA Matenro, en: null }
external_ids: { musicbrainz: a53bf117-d9b0-4c58-b078-75d9500b9f4a }
work: works/mi-da-ra-matenro
version: original
version_label: null
duration: "3:58"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:58", sources: [ sources/up-front-works-epce-5234 ] }
      - { value: "4:02", sources: [ sources/musicbrainz-release-epce-5234 ] }
    adopted: "3:58"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5234, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5234, supports: [ duration ] }
updated: 2026-12-09
---
