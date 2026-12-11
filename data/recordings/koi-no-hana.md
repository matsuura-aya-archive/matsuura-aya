---
id: recordings/koi-no-hana
type: recording
name: { ja: 恋の花, kana: null, romaji: Koi no Hana, en: null }
external_ids: { musicbrainz: 0646d7bd-cae1-4d36-a32d-ff888c3d4a1f }
work: works/koi-no-hana
version: original
version_label: null
duration: "3:56"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, as: BULGE }
conflicts:
  - field: duration
    values:
      - { value: "3:56", sources: [ sources/up-front-works-hkcn-50028 ] }
      - { value: "3:59", sources: [ sources/musicbrainz-release-hkcn-50028 ] }
    adopted: "3:56"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50028, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50028, supports: [ duration ] }
updated: 2026-12-11
---
