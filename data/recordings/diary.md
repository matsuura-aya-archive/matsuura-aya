---
id: recordings/diary
type: recording
name: { ja: ダイアリー, kana: だいありー, romaji: Diary, en: null }
external_ids: { musicbrainz: dad641d7-87dc-4071-b23f-7347f0cb8af7 }
work: works/diary
version: original
version_label: null
duration: "4:24"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/sakai-mikio, as: 酒井ミキオ }
conflicts:
  - field: duration
    values:
      - { value: "4:24", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "4:26", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "4:24"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%80%E3%82%A4%E3%82%A2%E3%83%AA%E3%83%BC/193327549?i=193328641" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
