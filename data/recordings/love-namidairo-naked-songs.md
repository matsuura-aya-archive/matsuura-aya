---
id: recordings/love-namidairo-naked-songs
type: recording
name: { ja: LOVE涙色, kana: らぶなみだいろ, romaji: LOVE Namida Iro, en: null }
external_ids: { musicbrainz: 50a38e39-4f85-47c9-ae56-40943b3ed875 }
work: works/love-namidairo
version: other
version_label: null
duration: "4:02"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:02", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "4:04", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:02"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/love%E6%B6%99%E8%89%B2/205711283?i=205712747" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ version, duration ] }
updated: 2026-12-06
---
