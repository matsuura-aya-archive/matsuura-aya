---
id: recordings/suki-ni-naccha-ikenai-hito
type: recording
name: { ja: 好きになっちゃいけない人, kana: null, romaji: Suki ni Naccha Ikenai Hito, en: null }
external_ids: { musicbrainz: 249bc4a6-1665-41d4-b9e8-c306f8c6e54f }
work: works/suki-ni-naccha-ikenai-hito
version: original
version_label: null
duration: "3:55"
artist_credit:
  text: 田中れいな・村上 愛・鈴木愛理
  parts:
    - { ref: people/tanaka-reina, as: 田中れいな, join: ・ }
    - { ref: people/murakami-megumi, as: 村上 愛, join: ・ }
    - { ref: people/suzuki-airi, as: 鈴木愛理 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:55", sources: [ sources/up-front-works-epce-5343 ] }
      - { value: "3:59", sources: [ sources/musicbrainz-release-epce-5343 ] }
    adopted: "3:55"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5343, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5343, supports: [ duration ] }
updated: 2026-12-11
---
