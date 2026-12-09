---
id: recordings/piriri-to-yuko
type: recording
name: { ja: ピリリと行こう！, kana: null, romaji: Piriri to Yuko!, en: null }
external_ids: { musicbrainz: 3f6127d0-d0fe-42a5-a6d1-5fce6b74cf62 }
work: works/piriri-to-yuko
version: original
version_label: null
duration: "3:38"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:38", sources: [ sources/up-front-works-pkcp-5040 ] }
      - { value: "3:41", sources: [ sources/musicbrainz-release-pkcp-5040 ] }
    adopted: "3:38"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5040, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5040, supports: [ duration ] }
updated: 2026-12-09
---
