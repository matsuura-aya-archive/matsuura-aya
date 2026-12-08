---
id: recordings/the-bigaku
type: recording
name: { ja: The 美学, kana: null, romaji: The Bigaku, en: null }
external_ids: { musicbrainz: a2ea5247-0f69-451f-a2d3-4bba1f672ed6 }
work: works/the-bigaku
version: original
version_label: null
duration: "4:04"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:04", sources: [ sources/up-front-works-epce-5176 ] }
      - { value: "4:06", sources: [ sources/musicbrainz-release-epce-5176 ] }
    adopted: "4:04"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/the-%E7%BE%8E%E5%AD%A6/205711259?i=205711265", youtube: "https://www.youtube.com/watch?v=Q9D700GzNk4" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5176, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5176, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
