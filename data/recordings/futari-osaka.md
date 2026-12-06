---
id: recordings/futari-osaka
type: recording
name: { ja: ふたり大阪, kana: ふたりおおさか, romaji: Futari Osaka, en: null }
external_ids: { musicbrainz: 3a037516-eef9-49a0-868e-ae62f5656b3d }
work: works/futari-osaka
version: original
version_label: null
duration: "4:37"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/doi-manao, as: 土肥真生 }
conflicts:
  - field: duration
    values:
      - { value: "4:37", sources: [ sources/up-front-works-epce-5831 ] }
      - { value: "4:42", sources: [ sources/musicbrainz-release-epce-5831 ] }
    adopted: "4:37"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%B5%E3%81%9F%E3%82%8A%E5%A4%A7%E9%98%AA/428879804?i=428879855" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5831, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5831, supports: [ duration ] }
updated: 2026-12-06
---
