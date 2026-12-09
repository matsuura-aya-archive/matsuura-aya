---
id: recordings/futarigurashi
type: recording
name: { ja: 二人暮し, kana: null, romaji: Futarigurashi, en: null }
external_ids: { musicbrainz: c76b7217-4015-4951-8a91-4fe3f81a5c8a }
work: works/futarigurashi
version: original
version_label: null
duration: "4:39"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, as: 明石昌夫 }
conflicts:
  - field: duration
    values:
      - { value: "4:39", sources: [ sources/up-front-works-epce-5115 ] }
      - { value: "4:42", sources: [ sources/musicbrainz-release-epce-5115 ] }
    adopted: "4:39"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5115, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5115, supports: [ duration ] }
updated: 2026-12-09
---
