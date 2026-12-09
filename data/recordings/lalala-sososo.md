---
id: recordings/lalala-sososo
type: recording
name: { ja: ラララーソソソ, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 258d2ebb-42f2-4b6e-b488-6cecfd9f7242 }
work: works/lalala-sososo
version: original
version_label: null
duration: "3:56"
artist_credit:
  text: 真野恵里菜
  parts:
    - { ref: people/mano-erina, as: 真野恵里菜 }
credits:
  - { role: arranger, ref: people/taisei-sharan-q, as: たいせい }
conflicts:
  - field: duration
    values:
      - { value: "3:56", sources: [ sources/up-front-works-tgcs-5086 ] }
      - { value: "4:01", sources: [ sources/musicbrainz-release-tgcs-5086 ] }
    adopted: "3:56"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-tgcs-5086, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-tgcs-5086, supports: [ duration ] }
updated: 2026-12-09
---
