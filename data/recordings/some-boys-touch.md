---
id: recordings/some-boys-touch
type: recording
name: { ja: SOME BOYS! TOUCH, kana: null, romaji: SOME BOYS! TOUCH, en: null }
external_ids: { musicbrainz: a7633a67-fa39-4b98-a9b0-84c1457e88c2 }
work: works/some-boys-touch
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/tanaka-nao, as: 田中直 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-pkcp-5070 ] }
      - { value: "4:33", sources: [ sources/musicbrainz-release-pkcp-5070 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5070, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5070, supports: [ duration ] }
updated: 2026-12-09
---
