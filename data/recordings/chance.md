---
id: recordings/chance
type: recording
name: { ja: チャンス！, kana: null, romaji: Chance!, en: null }
external_ids: { musicbrainz: 6cd9d4df-e9d2-4c7d-8787-c85c7f1a6488 }
work: works/chance
version: original
version_label: null
duration: "3:31"
artist_credit:
  text: 月島きらり starring 久住小春
  parts:
    - { as: 月島きらり starring 久住小春 }
credits:
  - { role: arranger, ref: people/iehara-masaki, as: 家原正樹 }
conflicts:
  - field: duration
    values:
      - { value: "3:31", sources: [ sources/up-front-works-epce-5510 ] }
      - { value: "3:37", sources: [ sources/musicbrainz-release-epce-5510 ] }
    adopted: "3:31"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5510, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5510, supports: [ duration ] }
updated: 2026-12-09
---
