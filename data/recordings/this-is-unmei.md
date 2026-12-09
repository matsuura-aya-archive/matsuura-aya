---
id: recordings/this-is-unmei
type: recording
name: { ja: This is 運命, kana: null, romaji: This Is Unmei, en: null }
external_ids: { musicbrainz: f94c0458-c62e-4637-9532-50428eb961cb }
work: works/this-is-unmei
version: original
version_label: null
duration: "3:56"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/team124, as: team124 }
conflicts:
  - field: duration
    values:
      - { value: "3:56", sources: [ sources/up-front-works-epce-5120 ] }
      - { value: "4:00", sources: [ sources/musicbrainz-release-epce-5120 ] }
    adopted: "3:56"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5120, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5120, supports: [ duration ] }
updated: 2026-12-08
---
