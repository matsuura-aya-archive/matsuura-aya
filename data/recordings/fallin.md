---
id: recordings/fallin
type: recording
name: { ja: Fallin', kana: null, romaji: Fallin', en: null }
external_ids: { musicbrainz: d7bb649b-7419-4d54-a71b-aee235bbe565 }
work: works/fallin
version: original
version_label: null
duration: "4:13"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/nakano-yuta, as: 中野雄太 }
conflicts:
  - field: duration
    values:
      - { value: "4:13", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:20", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:13"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/fallin/301603301?i=301603333" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
