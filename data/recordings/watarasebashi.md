---
id: recordings/watarasebashi
type: recording
name: { ja: 渡良瀬橋, kana: わたらせばし, romaji: Watarasebashi, en: null }
external_ids: { musicbrainz: 05ee9c3a-0d71-48bb-a6a8-a8d1c4395215 }
work: works/watarasebashi
version: original
version_label: null
duration: "4:14"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/makaino-koji, as: 馬飼野康二 }
conflicts:
  - field: duration
    values:
      - { value: "4:14", sources: [ sources/up-front-works-epce-5332 ] }
      - { value: "4:17", sources: [ sources/musicbrainz-release-epce-5332 ] }
    adopted: "4:14"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%B8%A1%E8%89%AF%E7%80%AC%E6%A9%8B/80269673?i=80269616", youtube: "https://www.youtube.com/watch?v=QLg2iS6ady4" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5332, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5332, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
