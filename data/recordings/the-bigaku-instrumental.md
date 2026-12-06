---
id: recordings/the-bigaku-instrumental
type: recording
name: { ja: The 美学(Instrumental), kana: null, romaji: The Bigaku (instrumental), en: null }
external_ids: { musicbrainz: badbf6da-7daf-426f-9bd2-3c0e36874115 }
work: works/the-bigaku
version: instrumental
version_label: Instrumental
duration: "4:04"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:04", sources: [ sources/up-front-works-epce-5176 ] }
      - { value: "4:05", sources: [ sources/musicbrainz-release-epce-5176 ] }
    adopted: "4:04"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/the-%E7%BE%8E%E5%AD%A6-instrumental/205711259?i=205711404" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5176, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5176, supports: [ duration ] }
updated: 2026-12-06
---
