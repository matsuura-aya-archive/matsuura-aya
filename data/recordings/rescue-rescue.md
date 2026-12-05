---
id: recordings/rescue-rescue
type: recording
name: { ja: レスキュー！レスキュー！, kana: れすきゅーれすきゅー, romaji: Rescue! Rescue!, en: null }
external_ids: { musicbrainz: 1af0c8fb-9632-44ce-841b-22edb1b8c639 }
work: works/rescue-rescue
version: original
version_label: null
duration: "4:08"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: コモリタミノル }
conflicts:
  - field: duration
    values:
      - { value: "4:08", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:14", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:08"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-05
---
