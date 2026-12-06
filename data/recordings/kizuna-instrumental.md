---
id: recordings/kizuna-instrumental
type: recording
name: { ja: きずな(Instrumental), kana: null, romaji: Kizuna (instrumental), en: null }
external_ids: { musicbrainz: 24de0c13-8908-44cb-b0b5-eb9a96753c0a }
work: works/kizuna
version: instrumental
version_label: Instrumental
duration: "4:30"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/araki-keiroku, as: 荒木啓六 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-epce-5558 ] }
      - { value: "4:31", sources: [ sources/musicbrainz-release-epce-5558 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%8D%E3%81%9A%E3%81%AA-instrumental/280245760?i=280245767" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5558, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5558, supports: [ duration ] }
updated: 2026-12-06
---
