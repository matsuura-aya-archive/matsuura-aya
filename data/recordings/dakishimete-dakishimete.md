---
id: recordings/dakishimete-dakishimete
type: recording
name: { ja: 抱きしめて 抱きしめて, kana: null, romaji: Dakishimete Dakishimete, en: null }
external_ids: { musicbrainz: f33654f5-2fe1-40a1-afe7-19bb69b7b0be }
work: works/dakishimete-dakishimete
version: original
version_label: null
duration: "3:50"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/egami-kotaro, as: 江上浩太郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:50", sources: [ sources/up-front-works-pkcp-5133 ] }
      - { value: "3:53", sources: [ sources/musicbrainz-release-pkcp-5133 ] }
    adopted: "3:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5133, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5133, supports: [ duration ] }
updated: 2026-12-09
---
