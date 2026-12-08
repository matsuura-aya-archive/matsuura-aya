---
id: recordings/gatsun
type: recording
name: { ja: ガツン, kana: がつん, romaji: Gatsun, en: null }
external_ids: { musicbrainz: 6b7a79a5-4d4c-4632-b6f7-53249ef4ea34 }
work: works/gatsun
version: original
version_label: null
duration: "4:18"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/muto-seiji, as: 武藤聖児 }
conflicts:
  - field: duration
    values:
      - { value: "4:18", sources: [ sources/up-front-works-epce-5617 ] }
      - { value: "4:23", sources: [ sources/musicbrainz-release-epce-5617 ] }
    adopted: "4:18"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%82%AC%E3%83%84%E3%83%B3/303714274?i=303714276" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5617, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5617, supports: [ duration ] }
updated: 2026-12-06
---
