---
id: recordings/kacchoii-ze-japan
type: recording
name: { ja: カッチョイイゼ！JAPAN, kana: null, romaji: Kacchoii ze! Japan, en: null }
external_ids: { musicbrainz: e4ae1ea9-ffad-4b0d-a924-5b2c7dbd3d8d }
work: works/kacchoii-ze-japan
version: original
version_label: null
duration: "4:08"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:08", sources: [ sources/up-front-works-pkcp-5050 ] }
      - { value: "4:12", sources: [ sources/musicbrainz-release-pkcp-5050 ] }
    adopted: "4:08"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5050, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5050, supports: [ duration ] }
updated: 2026-12-09
---
