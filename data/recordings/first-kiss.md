---
id: recordings/first-kiss
type: recording
name: { ja: FIRST KISS, kana: null, romaji: First Kiss, en: null }
external_ids: { musicbrainz: 5d88a541-1698-4eb2-a80c-8c09d80b2403 }
work: works/first-kiss
version: original
version_label: null
duration: "4:06"
artist_credit:
  text: あぁ！
  parts:
    - { ref: groups/aa, as: あぁ！ }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "4:06", sources: [ sources/up-front-works-pkcp-5030 ] }
      - { value: "4:09", sources: [ sources/musicbrainz-release-pkcp-5030 ] }
    adopted: "4:06"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5030, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5030, supports: [ duration ] }
updated: 2026-12-09
---
