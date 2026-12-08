---
id: recordings/egao
type: recording
name: { ja: 笑顔, kana: えがお, romaji: Egao, en: null }
external_ids: { musicbrainz: 74133aca-6582-48d6-9e6f-b572b3f6aa89 }
work: works/egao
version: original
version_label: null
duration: "5:45"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/oka-naoki, as: 岡ナオキ }
conflicts:
  - field: duration
    values:
      - { value: "5:45", sources: [ sources/up-front-works-epce-5495 ] }
      - { value: "5:48", sources: [ sources/musicbrainz-release-epce-5495 ] }
    adopted: "5:45"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%AC%91%E9%A1%94/261040608?i=261040659", youtube: "https://www.youtube.com/watch?v=COoY4qWqL-k" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5495, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5495, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
