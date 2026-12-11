---
id: recordings/koi-no-nukegara
type: recording
name: { ja: 恋のヌケガラ, kana: null, romaji: Koi no Nukegara, en: null }
external_ids: { musicbrainz: caa0b5ac-d25a-4eb3-8fcc-99cb2830a278 }
work: works/koi-no-nukegara
version: original
version_label: null
duration: "3:55"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "3:55", sources: [ sources/up-front-works-pkcp-5048 ] }
      - { value: "3:59", sources: [ sources/musicbrainz-release-pkcp-5048 ] }
    adopted: "3:55"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5048, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5048, supports: [ duration ] }
updated: 2026-12-11
---
