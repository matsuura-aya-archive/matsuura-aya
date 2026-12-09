---
id: recordings/amasugita-kajitsu
type: recording
name: { ja: 甘すぎた果実, kana: null, romaji: Amasugita Kajitsu, en: null }
external_ids: { musicbrainz: c3d630e3-de71-4823-8ce5-37eb912df52a }
work: works/amasugita-kajitsu
version: original
version_label: null
duration: "3:43"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, ref: people/yano-hiroyasu, as: 矢野博康 }
conflicts:
  - field: duration
    values:
      - { value: "3:43", sources: [ sources/up-front-works-hkcn-50038 ] }
      - { value: "3:45", sources: [ sources/musicbrainz-release-hkcn-50038 ] }
    adopted: "3:43"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50038, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50038, supports: [ duration ] }
updated: 2026-12-09
---
