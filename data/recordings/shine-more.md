---
id: recordings/shine-more
type: recording
name: { ja: SHINE MORE, kana: null, romaji: SHINE MORE, en: null }
external_ids: { musicbrainz: 9b69b0cd-a292-4f1b-a703-9aa7ae6b9a1e }
work: works/shine-more
version: original
version_label: null
duration: "4:01"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:01", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "4:04", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "4:01"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/shine-more/193327549?i=193328987" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
