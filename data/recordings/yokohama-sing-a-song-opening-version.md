---
id: recordings/yokohama-sing-a-song-opening-version
type: recording
name: { ja: YOKOHAMA SING A SONG(Opening Version), kana: null, romaji: YOKOHAMA SING A SONG (opening version), en: null }
external_ids: { musicbrainz: 622435a7-e0a6-4ae4-be18-da65ecb4bdb2 }
work: works/yokohama-sing-a-song
version: other
version_label: Opening Version
duration: "1:54"
artist_credit:
  text: 松浦亜弥・アンサンブル
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "・" }
    - { as: アンサンブル }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "1:54", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:56", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
