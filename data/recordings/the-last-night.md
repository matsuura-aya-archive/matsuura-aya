---
id: recordings/the-last-night
type: recording
name: { ja: THE LAST NIGHT, kana: null, romaji: THE LAST NIGHT, en: null }
external_ids: { musicbrainz: 7d269fff-119b-4cb7-b201-a517dd9bebce }
work: works/the-last-night
version: original
version_label: null
duration: "5:11"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
  - { role: arranger, ref: people/murayama-tatsuya, as: 村山達哉, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "5:11", sources: [ sources/up-front-works-epce-5239 ] }
      - { value: "5:15", sources: [ sources/musicbrainz-release-epce-5239 ] }
    adopted: "5:11"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/the-last-night/206239375?i=206239385", youtube: "https://www.youtube.com/watch?v=UmxFhFbyQF8" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5239, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5239, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
