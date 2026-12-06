---
id: recordings/oshare
type: recording
name: { ja: オシャレ！, kana: おしゃれ, romaji: Oshare!, en: null }
external_ids: { musicbrainz: 38019a21-6572-43b2-8843-4a3318be0c42 }
work: works/oshare
version: original
version_label: null
duration: "4:50"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:50", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:50"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%82%AA%E3%82%B7%E3%83%A3%E3%83%AC/193327116?i=193327579" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-06
---
