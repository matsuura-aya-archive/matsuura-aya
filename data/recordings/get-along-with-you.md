---
id: recordings/get-along-with-you
type: recording
name: { ja: GET ALONG WITH YOU, kana: null, romaji: Get Along With You, en: null }
external_ids: { musicbrainz: c173d046-9377-4961-a226-6649280d9a7d }
work: works/get-along-with-you
version: original
version_label: null
duration: "4:54"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "4:54", sources: [ sources/up-front-works-epce-5211 ] }
      - { value: "4:57", sources: [ sources/musicbrainz-release-epce-5211 ] }
    adopted: "4:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5211, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5211, supports: [ duration ] }
updated: 2026-12-09
---
