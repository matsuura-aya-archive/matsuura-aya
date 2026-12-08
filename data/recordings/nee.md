---
id: recordings/nee
type: recording
name: { ja: ね〜え？, kana: ねーえ, romaji: Ne~e?, en: null }
external_ids: { musicbrainz: 65765950-1964-4002-90af-244441496677 }
work: works/nee
version: original
version_label: null
duration: "3:27"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/konishi-yasuharu, as: 小西康陽 }
conflicts:
  - field: duration
    values:
      - { value: "3:27", sources: [ sources/up-front-works-epce-5203 ] }
      - { value: "3:31", sources: [ sources/musicbrainz-release-epce-5203 ] }
    adopted: "3:27"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%AD-%E3%81%88/206239197?i=206239199", youtube: "https://www.youtube.com/watch?v=aUvWsZHUKvM" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5203, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5203, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
