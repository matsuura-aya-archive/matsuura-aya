---
id: recordings/manopiano
type: recording
name: { ja: マノピアノ, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: b402b450-0ae1-4267-bc5c-13c2a3b39dbb }
work: works/manopiano
version: original
version_label: null
duration: "3:52"
artist_credit:
  text: 真野恵里菜
  parts:
    - { ref: people/mano-erina, as: 真野恵里菜 }
credits:
  - { role: arranger, ref: people/taisei-sharan-q, as: たいせい }
conflicts:
  - field: duration
    values:
      - { value: "3:52", sources: [ sources/up-front-works-tgcs-5025 ] }
      - { value: "3:57", sources: [ sources/musicbrainz-release-tgcs-5025 ] }
    adopted: "3:52"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-tgcs-5025, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-tgcs-5025, supports: [ duration ] }
updated: 2026-12-09
---
