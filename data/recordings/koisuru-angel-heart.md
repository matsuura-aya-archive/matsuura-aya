---
id: recordings/koisuru-angel-heart
type: recording
name: { ja: 恋する♡エンジェル♡ハート, kana: null, romaji: Koisuru Angel Heart, en: null }
external_ids: { musicbrainz: 60b84727-dce0-46da-b467-40d3723f18d0 }
work: works/koisuru-angel-heart
version: original
version_label: null
duration: "3:39"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/yamazaki-jun, as: 山崎淳 }
conflicts:
  - field: duration
    values:
      - { value: "3:39", sources: [ sources/up-front-works-pkcp-5085 ] }
      - { value: "3:42", sources: [ sources/musicbrainz-release-pkcp-5085 ] }
    adopted: "3:39"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5085, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5085, supports: [ duration ] }
updated: 2026-12-09
---
