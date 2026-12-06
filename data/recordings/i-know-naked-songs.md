---
id: recordings/i-know-naked-songs
type: recording
name: { ja: I know, kana: null, romaji: I know, en: null }
external_ids: { musicbrainz: 250bd596-3009-4722-ae71-08abe2228c4f }
work: works/i-know
version: other
version_label: null
duration: "4:19"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:19", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "4:21", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/i-know/205711283?i=205712631" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ version, duration ] }
updated: 2026-12-06
---
