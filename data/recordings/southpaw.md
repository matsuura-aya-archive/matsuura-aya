---
id: recordings/southpaw
type: recording
name: { ja: サウスポー, kana: null, romaji: Southpaw, en: null }
external_ids: { musicbrainz: ff51a271-26b5-45ca-8f5f-14b0e84c873b }
work: works/southpaw
version: original
version_label: null
duration: "3:34"
artist_credit:
  text: W
  parts:
    - { ref: groups/w, as: W }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "3:34", sources: [ sources/up-front-works-epce-5289 ] }
      - { value: "3:36", sources: [ sources/musicbrainz-release-epce-5289 ] }
    adopted: "3:34"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5289, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5289, supports: [ duration ] }
updated: 2026-12-09
---
