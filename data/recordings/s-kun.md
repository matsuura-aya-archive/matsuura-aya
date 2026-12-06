---
id: recordings/s-kun
type: recording
name: { ja: S君, kana: null, romaji: S kun, en: null }
external_ids: { musicbrainz: 6a90fcd3-af6e-45cb-8cd6-2f4221dea997 }
work: works/s-kun
version: original
version_label: null
duration: "4:11"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:11", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:14", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:11"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/s%E5%90%9B/193327116?i=193329042" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-06
---
