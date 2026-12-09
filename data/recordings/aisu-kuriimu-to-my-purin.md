---
id: recordings/aisu-kuriimu-to-my-purin
type: recording
name: { ja: 愛すクリ〜ムとMyプリン, kana: null, romaji: Aisu Kuriimu to My Purin, en: null }
external_ids: { musicbrainz: 929c24eb-446e-4f0d-9166-f72050b3d7e8 }
work: works/aisu-kuriimu-to-my-purin
version: original
version_label: null
duration: "3:55"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/okubo-kaoru, as: 大久保薫 }
conflicts:
  - field: duration
    values:
      - { value: "3:55", sources: [ sources/up-front-works-pkcp-5073 ] }
      - { value: "3:56", sources: [ sources/musicbrainz-release-pkcp-5073 ] }
    adopted: "3:55"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5073, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5073, supports: [ duration ] }
updated: 2026-12-09
---
