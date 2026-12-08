---
id: recordings/100kai-no-kiss
type: recording
name: { ja: 100回のKISS, kana: ひゃっかいのきす, romaji: 100kai no Kiss, en: null }
external_ids: { musicbrainz: bb386403-89c0-4ec6-949a-1d4788e752cd }
work: works/100kai-no-kiss
version: original
version_label: null
duration: "4:35"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:35", sources: [ sources/up-front-works-epce-5128 ] }
      - { value: "4:38", sources: [ sources/musicbrainz-release-epce-5128 ] }
    adopted: "4:35"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/100%E5%9B%9E%E3%81%AEkiss/187178859?i=187178880", youtube: "https://www.youtube.com/watch?v=A7tBH2j_j_w" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5128, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5128, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
