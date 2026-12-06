---
id: recordings/oshare-naked-songs
type: recording
name: { ja: オシャレ！, kana: おしゃれ, romaji: Oshare!, en: null }
external_ids: { musicbrainz: 982c235d-ebfc-4bc6-a6a8-209fad25e8c8 }
work: works/oshare
version: other
version_label: null
duration: "4:57"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:57", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "5:00", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:57"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%82%AA%E3%82%B7%E3%83%A3%E3%83%AC/205711283?i=205712575" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ version, duration ] }
updated: 2026-12-06
---
