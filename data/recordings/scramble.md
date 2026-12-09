---
id: recordings/scramble
type: recording
name: { ja: スクランブル, kana: null, romaji: Scramble, en: null }
external_ids: { musicbrainz: 7de60aa4-c94e-4c34-8601-122e1e834850 }
work: works/scramble
version: original
version_label: null
duration: "5:09"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "5:09", sources: [ sources/up-front-works-pkcp-5022 ] }
      - { value: "5:13", sources: [ sources/musicbrainz-release-pkcp-5022 ] }
    adopted: "5:09"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5022, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5022, supports: [ duration ] }
updated: 2026-12-09
---
