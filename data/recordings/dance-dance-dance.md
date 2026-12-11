---
id: recordings/dance-dance-dance
type: recording
name: { ja: DANCE DANCE DANCE, kana: null, romaji: DANCE DANCE DANCE, en: null }
external_ids: { musicbrainz: 02e5d9a4-ed06-4523-aa11-3e26776325af }
work: works/dance-dance-dance
version: original
version_label: null
duration: "4:24"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:24", sources: [ sources/up-front-works-pkcp-5038 ] }
      - { value: "4:26", sources: [ sources/musicbrainz-release-pkcp-5038 ] }
    adopted: "4:24"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5038, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5038, supports: [ duration ] }
updated: 2026-12-11
---
