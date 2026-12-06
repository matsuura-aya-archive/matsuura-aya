---
id: recordings/tropical-koishiteru-naked-songs
type: recording
name: { ja: トロピカ～ル恋して～る, kana: とろぴかーるこいしてーる, romaji: Tropical Koishiteru, en: null }
external_ids: { musicbrainz: 65fbac1a-a8a5-4ebd-b34c-610feb00a24a }
work: works/tropical-koishiteru
version: other
version_label: null
duration: "4:20"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:20", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "4:24", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:20"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%88%E3%83%AD%E3%83%94%E3%82%AB-%E3%83%AB%E6%81%8B%E3%81%97%E3%81%A6-%E3%82%8B/205711283?i=205712817" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ version, duration ] }
updated: 2026-12-06
---
