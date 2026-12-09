---
id: recordings/glass-no-pumps
type: recording
name: { ja: ガラスのパンプス, kana: null, romaji: Glass no Pumps, en: null }
external_ids: { musicbrainz: 4e0070a4-97ac-4b10-b697-83dd947fe4f8 }
work: works/glass-no-pumps
version: original
version_label: null
duration: "4:15"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:15", sources: [ sources/up-front-works-pkcp-5066 ] }
      - { value: "4:18", sources: [ sources/musicbrainz-release-pkcp-5066 ] }
    adopted: "4:15"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5066, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5066, supports: [ duration ] }
updated: 2026-12-09
---
