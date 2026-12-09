---
id: recordings/mikan-no-hana-saku-oka
type: recording
name: { ja: みかんの花咲く丘, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 2d743c9e-ddea-40b5-847b-05fb5217baa6 }
work: works/mikan-no-hana-saku-oka
version: original
version_label: null
duration: "2:03"
artist_credit:
  text: 稲葉貴子、里田まい、石井リカ、藤本美貴
  parts:
    - { as: 稲葉貴子、里田まい、石井リカ、藤本美貴 }
credits:
  - { role: arranger, ref: people/yamao-masato, as: 山尾正人 }
conflicts:
  - field: duration
    values:
      - { value: "2:03", sources: [ sources/up-front-works-pkcp-5003 ] }
      - { value: "2:07", sources: [ sources/musicbrainz-release-pkcp-5003 ] }
    adopted: "2:03"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5003, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5003, supports: [ duration ] }
updated: 2026-12-09
---
