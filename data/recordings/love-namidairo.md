---
id: recordings/love-namidairo
type: recording
name: { ja: LOVE涙色, kana: らぶなみだいろ, romaji: LOVE Namida Iro, en: null }
external_ids: { musicbrainz: bd168375-2bbc-47c9-9785-d62b9dc6d575 }
work: works/love-namidairo
version: original
version_label: null
duration: "4:15"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/watanabe-cher, as: 渡部チェル }
conflicts:
  - field: duration
    values:
      - { value: "4:15", sources: [ sources/up-front-works-epce-5117 ] }
      - { value: "4:19", sources: [ sources/musicbrainz-release-epce-5117 ] }
    adopted: "4:15"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/love%E6%B6%99%E8%89%B2/187177226?i=187177313", youtube: "https://www.youtube.com/watch?v=B85xamk1FEM" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5117, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5117, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
