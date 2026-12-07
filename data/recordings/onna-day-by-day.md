---
id: recordings/onna-day-by-day
type: recording
name: { ja: 女 Day by Day, kana: null, romaji: Onna Day by Day, en: null }
external_ids: { musicbrainz: 5dd2adbd-7716-464b-93cd-61d2a0437119 }
work: works/onna-day-by-day
version: original
version_label: null
duration: "3:46"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yasuoka-yoichiro, as: 安岡洋一郎 }
conflicts:
  - field: duration
    values:
      - { value: "3:46", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "3:51", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "3:46"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%A5%B3-day-by-day/265261465?i=265262524" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
