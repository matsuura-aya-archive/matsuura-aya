---
id: recordings/sans-toi-ma-mie
type: recording
name: { ja: サン・トワ・マミー, kana: null, romaji: "Sans toi, ma mie", en: null }
external_ids: { musicbrainz: 92064dc8-0b7e-467b-a057-7258850df755 }
work: works/sans-toi-ma-mie
version: original
version_label: null
duration: "3:20"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:20", sources: [ sources/up-front-works-pkcp-5015 ] }
      - { value: "3:24", sources: [ sources/musicbrainz-release-pkcp-5015 ] }
    adopted: "3:20"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5015, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5015, supports: [ duration ] }
updated: 2026-12-09
---
