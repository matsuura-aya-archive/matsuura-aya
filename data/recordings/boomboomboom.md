---
id: recordings/boomboomboom
type: recording
name: { ja: boomboomboom, kana: null, romaji: boomboomboom, en: null }
external_ids: { musicbrainz: d5b70918-f743-45b5-b078-9f2a3e66e8ec }
work: works/boomboomboom
version: original
version_label: null
duration: "4:38"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/sakuma-makoto, as: 佐久間誠 }
conflicts:
  - field: duration
    values:
      - { value: "4:38", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:46", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:38"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/boomboomboom/301603301?i=301603310" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
