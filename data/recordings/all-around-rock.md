---
id: recordings/all-around-rock
type: recording
name: { ja: ALL AROUND ROCK, kana: null, romaji: ALL AROUND ROCK, en: null }
external_ids: { musicbrainz: fa09af1d-68e8-400b-8826-cde89a83dd6e }
work: works/all-around-rock
version: original
version_label: null
duration: "3:28"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/miyanaga-jiro, as: 宮永治郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:28", sources: [ sources/up-front-works-epce-5692 ] }
      - { value: "3:31", sources: [ sources/musicbrainz-release-epce-5692 ] }
    adopted: "3:28"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5692, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5692, supports: [ duration ] }
updated: 2026-12-11
---
