---
id: recordings/special-generation
type: recording
name: { ja: スッペシャル ジェネレ〜ション, kana: null, romaji: Special Generation, en: null }
external_ids: { musicbrainz: 34a1642d-a03f-4760-b6c0-0d94b4eaaf8e }
work: works/special-generation
version: original
version_label: null
duration: "4:03"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/makaino-koji, as: 馬飼野康二 }
conflicts:
  - field: duration
    values:
      - { value: "4:03", sources: [ sources/up-front-works-pkcp-5051 ] }
      - { value: "4:06", sources: [ sources/musicbrainz-release-pkcp-5051 ] }
    adopted: "4:03"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5051, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5051, supports: [ duration ] }
updated: 2026-12-09
---
