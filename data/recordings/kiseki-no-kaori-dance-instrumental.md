---
id: recordings/kiseki-no-kaori-dance-instrumental
type: recording
name: { ja: 奇跡の香りダンス。(Instrumental), kana: null, romaji: Kiseki no Kaori Dance (instrumental), en: null }
external_ids: { musicbrainz: 0149b9d0-67ed-4004-8ee8-322e19703a70 }
work: works/kiseki-no-kaori-dance
version: instrumental
version_label: Instrumental
duration: "4:27"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:27", sources: [ sources/up-front-works-epce-5262 ] }
      - { value: "4:25", sources: [ sources/musicbrainz-release-epce-5262 ] }
    adopted: "4:27"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%A5%87%E8%B7%A1%E3%81%AE%E9%A6%99%E3%82%8A%E3%83%80%E3%83%B3%E3%82%B9-instrumental/206239833?i=206240146" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5262, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5262, supports: [ duration ] }
updated: 2026-12-06
---
