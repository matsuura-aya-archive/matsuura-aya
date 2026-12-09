---
id: recordings/jaja-uma-paradise
type: recording
name: { ja: じゃじゃ馬パラダイス, kana: null, romaji: Jaja Uma Paradise, en: null }
external_ids: { musicbrainz: 8cdf1e15-64b9-4589-af06-5ca904253db3 }
work: works/jaja-uma-paradise
version: original
version_label: null
duration: "4:12"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, as: 菊池知樹 }
conflicts:
  - field: duration
    values:
      - { value: "4:12", sources: [ sources/up-front-works-pkcp-5097 ] }
      - { value: "4:15", sources: [ sources/musicbrainz-release-pkcp-5097 ] }
    adopted: "4:12"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5097, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5097, supports: [ duration ] }
updated: 2026-12-09
---
