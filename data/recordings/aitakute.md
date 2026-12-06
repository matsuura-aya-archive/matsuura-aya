---
id: recordings/aitakute
type: recording
name: { ja: 逢いたくて, kana: あいたくて, romaji: Aitakute, en: null }
external_ids: { musicbrainz: baa937e4-2144-4eec-9286-4a2a04b6c244 }
work: works/aitakute
version: original
version_label: null
duration: "4:11"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kojima-hisamasa, as: 小島久政 }
conflicts:
  - field: duration
    values:
      - { value: "4:11", sources: [ sources/up-front-works-epce-5278 ] }
      - { value: "4:15", sources: [ sources/musicbrainz-release-epce-5278 ] }
    adopted: "4:11"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E9%80%A2%E3%81%84%E3%81%9F%E3%81%8F%E3%81%A6/1704598067?i=1704598069" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5278, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5278, supports: [ duration ] }
updated: 2026-12-06
---
