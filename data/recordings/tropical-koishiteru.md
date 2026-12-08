---
id: recordings/tropical-koishiteru
type: recording
name: { ja: トロピカ〜ル恋して〜る, kana: とろぴかーるこいしてーる, romaji: Tropical Koishiteru, en: null }
external_ids: { musicbrainz: 35fbb65d-74e5-4c5a-b44a-2bb169e47ca6 }
work: works/tropical-koishiteru
version: original
version_label: null
duration: "4:38"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "4:38", sources: [ sources/up-front-works-epce-5105 ] }
      - { value: "4:41", sources: [ sources/musicbrainz-release-epce-5105 ] }
    adopted: "4:38"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%88%E3%83%AD%E3%83%94%E3%82%AB-%E3%83%AB%E6%81%8B%E3%81%97%E3%81%A6-%E3%82%8B/187155181?i=187155195", youtube: "https://www.youtube.com/watch?v=-g8qPit4mo4" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5105, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5105, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
