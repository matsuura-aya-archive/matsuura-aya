---
id: recordings/onna-no-yujo-mondai
type: recording
name: { ja: 女の友情問題, kana: おんなのゆうじょうもんだい, romaji: Onna no Yujo Mondai, en: null }
external_ids: { musicbrainz: bd45701e-507f-439c-a0ba-9eb80f9e9b32 }
work: works/onna-no-yujo-mondai
version: original
version_label: null
duration: "3:47"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:47", sources: [ sources/up-front-works-epce-5203 ] }
      - { value: "3:51", sources: [ sources/musicbrainz-release-epce-5203 ] }
    adopted: "3:47"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%A5%B3%E3%81%AE%E5%8F%8B%E6%83%85%E5%95%8F%E9%A1%8C/206239197?i=206239328" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5203, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5203, supports: [ duration ] }
updated: 2026-12-06
---
