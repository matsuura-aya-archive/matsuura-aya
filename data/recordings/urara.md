---
id: recordings/urara
type: recording
name: { ja: うらら, kana: null, romaji: Urara, en: null }
external_ids: { musicbrainz: 41d67a59-e9a2-4a80-8bad-ad6b0e2f786c }
work: works/urara
version: original
version_label: null
duration: "5:06"
artist_credit:
  text: 中澤裕子
  parts:
    - { ref: people/nakazawa-yuko, as: 中澤裕子 }
credits:
  - { role: arranger, ref: people/uesugi-hiroshi, as: 上杉洋史 }
conflicts:
  - field: duration
    values:
      - { value: "5:06", sources: [ sources/up-front-works-epce-5423 ] }
      - { value: "5:09", sources: [ sources/musicbrainz-release-epce-5423 ] }
    adopted: "5:06"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5423, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5423, supports: [ duration ] }
updated: 2026-12-09
---
