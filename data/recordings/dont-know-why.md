---
id: recordings/dont-know-why
type: recording
name: { ja: Don't Know Why, kana: null, romaji: Don't Know Why, en: null }
external_ids: { musicbrainz: 56e4d7b2-b51e-4969-8562-87fd13038d60 }
work: works/dont-know-why
version: original
version_label: null
duration: "3:11"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:11", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "3:14", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "3:11"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/dont-know-why/205711283?i=205712904" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ duration ] }
updated: 2026-12-06
---
