---
id: recordings/koi-wo-shichaimashita
type: recording
name: { ja: 恋をしちゃいました！, kana: null, romaji: Koi wo Shichaimashita!, en: null }
external_ids: { musicbrainz: 0805693b-cb08-4a55-90b7-c6c6c8d8fe0f }
work: works/koi-wo-shichaimashita
version: original
version_label: null
duration: "4:46"
artist_credit:
  text: タンポポ
  parts:
    - { ref: groups/tanpopo, as: タンポポ }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "4:46", sources: [ sources/up-front-works-epce-5091 ] }
      - { value: "4:50", sources: [ sources/musicbrainz-release-epce-5091 ] }
    adopted: "4:46"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5091, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5091, supports: [ duration ] }
updated: 2026-12-09
---
