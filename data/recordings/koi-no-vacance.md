---
id: recordings/koi-no-vacance
type: recording
name: { ja: 恋のバカンス, kana: null, romaji: Koi no Vacance, en: null }
external_ids: { musicbrainz: 680d94b3-d3aa-4a92-912f-29ea05d06b96 }
work: works/koi-no-vacance
version: original
version_label: null
duration: "2:53"
artist_credit:
  text: W
  parts:
    - { ref: groups/w, as: W }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "2:53", sources: [ sources/up-front-works-epce-5288 ] }
      - { value: "2:56", sources: [ sources/musicbrainz-release-epce-5288 ] }
    adopted: "2:53"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5288, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5288, supports: [ duration ] }
updated: 2026-12-11
---
