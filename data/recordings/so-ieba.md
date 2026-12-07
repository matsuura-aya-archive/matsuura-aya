---
id: recordings/so-ieba
type: recording
name: { ja: そう言えば, kana: そういえば, romaji: So Ieba, en: null }
external_ids: { musicbrainz: f86e2c9a-b0d0-4720-b131-3204bb56feda }
work: works/so-ieba
version: original
version_label: null
duration: "4:05"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
  - { role: arranger, ref: people/murayama-tatsuya, as: 村山達哉, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:05", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:07", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:05"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%9D%E3%81%86%E8%A8%80%E3%81%88%E3%81%B0/193327116?i=193328698" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-06
---
