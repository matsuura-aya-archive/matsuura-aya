---
id: recordings/yujo-jo-kalbi
type: recording
name: { ja: 友情～上カルビ～, kana: null, romaji: Yujo ~Jo Kalbi~, en: null }
external_ids: { musicbrainz: a6653b2c-bfa3-42b0-a025-693f1e9c3d92 }
work: works/yujo-jo-kalbi
version: original
version_label: null
duration: "3:31"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "3:31", sources: [ sources/up-front-works-epce-5376 ] }
      - { value: "3:34", sources: [ sources/musicbrainz-release-epce-5376 ] }
    adopted: "3:31"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%8F%8B%E6%83%85-%E4%B8%8A%E3%82%AB%E3%83%AB%E3%83%93/80270122?i=80269776" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5376, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5376, supports: [ duration ] }
updated: 2026-12-06
---
