---
id: recordings/gatamekira
type: recording
name: { ja: ガタメキラ, kana: null, romaji: Gatamekira, en: null }
external_ids: { musicbrainz: 56c10789-a2a7-4bcf-9ddb-20e0c71ccf82 }
work: works/gatamekira
version: original
version_label: null
duration: "5:22"
artist_credit:
  text: 太陽とシスコムーン
  parts:
    - { ref: groups/taiyo-to-ciscomoon, as: 太陽とシスコムーン }
credits:
  - { role: arranger, ref: people/matsubara-ken, as: 松原憲 }
conflicts:
  - field: duration
    values:
      - { value: "5:22", sources: [ sources/up-front-works-epde-1040 ] }
      - { value: "5:23", sources: [ sources/musicbrainz-release-epde-1040 ] }
    adopted: "5:22"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1040, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1040, supports: [ duration ] }
updated: 2026-12-08
---
