---
id: recordings/ai-suite-room
type: recording
name: { ja: 愛〜スイートルーム〜, kana: null, romaji: Ai ~Suite Room~, en: null }
external_ids: { musicbrainz: 5e4e04f4-955c-424f-a18b-08f6abf77fdd }
work: works/ai-suite-room
version: original
version_label: null
duration: "4:21"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:21", sources: [ sources/up-front-works-pkcp-5059 ] }
      - { value: "4:13", sources: [ sources/musicbrainz-release-pkcp-5059 ] }
    adopted: "4:21"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5059, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5059, supports: [ duration ] }
updated: 2026-12-09
---
