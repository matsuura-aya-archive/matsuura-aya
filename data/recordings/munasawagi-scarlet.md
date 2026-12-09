---
id: recordings/munasawagi-scarlet
type: recording
name: { ja: 胸さわぎスカーレット, kana: null, romaji: Munasawagi Scarlet, en: null }
external_ids: { musicbrainz: c736fd6d-7b3c-4c94-b6bf-74c5a20b9f79 }
work: works/munasawagi-scarlet
version: original
version_label: null
duration: "4:13"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "4:13", sources: [ sources/up-front-works-pkcp-5074 ] }
      - { value: "4:16", sources: [ sources/musicbrainz-release-pkcp-5074 ] }
    adopted: "4:13"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5074, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5074, supports: [ duration ] }
updated: 2026-12-09
---
