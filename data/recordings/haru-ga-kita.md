---
id: recordings/haru-ga-kita
type: recording
name: { ja: 春が来た, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 25200151-cb2e-46ba-a154-3738cbadfe3e }
work: works/haru-ga-kita
version: original
version_label: null
duration: "2:25"
artist_credit:
  text: 加護亜依、平家みちよ、斉藤瞳
  parts:
    - { as: 加護亜依、平家みちよ、斉藤瞳 }
credits:
  - { role: arranger, as: 渡辺美佳久保寛一郎 }
conflicts:
  - field: duration
    values:
      - { value: "2:25", sources: [ sources/up-front-works-pkcp-5003 ] }
      - { value: "2:28", sources: [ sources/musicbrainz-release-pkcp-5003 ] }
    adopted: "2:25"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5003, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5003, supports: [ duration ] }
updated: 2026-12-09
---
