---
id: recordings/hyacinth
type: recording
name: { ja: 風信子, kana: ひやしんす, romaji: Hyacinth, en: null }
external_ids: { musicbrainz: c0a1a4e7-f830-49fc-beb2-dc3feb6e7f5b }
work: works/hyacinth
version: original
version_label: null
duration: "4:41"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kojima-hisamasa, as: 小島久政 }
conflicts:
  - field: duration
    values:
      - { value: "4:41", sources: [ sources/up-front-works-epce-5278 ] }
      - { value: "4:44", sources: [ sources/musicbrainz-release-epce-5278 ] }
    adopted: "4:41"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E9%A2%A8%E4%BF%A1%E5%AD%90-%E3%83%92%E3%83%A4%E3%82%B7%E3%83%B3%E3%82%B9/1704598067?i=1704598068", youtube: "https://www.youtube.com/watch?v=_BXlt5mKRvU" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5278, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5278, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
