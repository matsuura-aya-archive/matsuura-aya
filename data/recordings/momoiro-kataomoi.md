---
id: recordings/momoiro-kataomoi
type: recording
name: { ja: ♡桃色片想い♡, kana: ももいろかたおもい, romaji: Momoiro Kataomoi, en: null }
external_ids: { musicbrainz: 75770d11-c364-4ac3-991e-0984c3413293 }
work: works/momoiro-kataomoi
version: original
version_label: null
duration: "4:19"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:19", sources: [ sources/up-front-works-epce-5141 ] }
      - { value: "4:22", sources: [ sources/musicbrainz-release-epce-5141 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%A1%83%E8%89%B2%E7%89%87%E6%83%B3%E3%81%84/187180224?i=187180241", youtube: "https://www.youtube.com/watch?v=IIj6RlHtS9w" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5141, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5141, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
