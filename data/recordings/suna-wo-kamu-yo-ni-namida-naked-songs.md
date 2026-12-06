---
id: recordings/suna-wo-kamu-yo-ni-namida-naked-songs
type: recording
name: { ja: 砂を噛むように…NAMIDA, kana: null, romaji: Suna wo Kamu Yo ni... NAMIDA, en: null }
external_ids: { musicbrainz: 31937314-eae0-42f7-af93-9ca9304632d6 }
work: works/suna-wo-kamu-yo-ni-namida
version: other
version_label: null
duration: "4:15"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:15", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "4:17", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:15"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%A0%82%E3%82%92%E5%99%9B%E3%82%80%E3%82%88%E3%81%86%E3%81%AB-namida/205711283?i=205713021" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ version, duration ] }
updated: 2026-12-06
---
