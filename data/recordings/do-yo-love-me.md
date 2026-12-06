---
id: recordings/do-yo-love-me
type: recording
name: { ja: DO YOU LOVE ME？, kana: null, romaji: DO YO LOVE ME?, en: null }
external_ids: { musicbrainz: 8ff2de96-9a45-49db-b530-3bc10708d7e4 }
work: works/do-yo-love-me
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
      - { value: "4:19", sources: [ sources/up-front-works-epce-5239 ] }
      - { value: "4:24", sources: [ sources/musicbrainz-release-epce-5239 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/do-you-love-me/206239375?i=206239611" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5239, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5239, supports: [ duration ] }
updated: 2026-12-06
---
