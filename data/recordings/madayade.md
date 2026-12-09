---
id: recordings/madayade
type: recording
name: { ja: MADAYADE, kana: null, romaji: MADAYADE, en: null }
external_ids: { musicbrainz: 6221cec6-4c67-4c85-a76a-26cfd760229a }
work: works/madayade
version: original
version_label: null
duration: "3:44"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:44", sources: [ sources/up-front-works-pkcp-5127 ] }
      - { value: "3:47", sources: [ sources/musicbrainz-release-pkcp-5127 ] }
    adopted: "3:44"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5127, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5127, supports: [ duration ] }
updated: 2026-12-09
---
