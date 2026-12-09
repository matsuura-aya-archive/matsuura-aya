---
id: recordings/robokiss
type: recording
name: { ja: ロボキッス, kana: null, romaji: Robokiss, en: null }
external_ids: { musicbrainz: 77f3ba31-9807-4c34-9078-8e69b28d3c1b }
work: works/robokiss
version: original
version_label: null
duration: "3:34"
artist_credit:
  text: W
  parts:
    - { ref: groups/w, as: W }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:34", sources: [ sources/up-front-works-epce-5312 ] }
      - { value: "3:37", sources: [ sources/musicbrainz-release-epce-5312 ] }
    adopted: "3:34"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5312, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5312, supports: [ duration ] }
updated: 2026-12-08
---
