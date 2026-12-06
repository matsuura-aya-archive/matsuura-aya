---
id: recordings/i-know
type: recording
name: { ja: I know, kana: null, romaji: I know, en: null }
external_ids: { musicbrainz: 2eac1096-be94-4ace-8a9b-ff4add7108b7 }
work: works/i-know
version: original
version_label: null
duration: "4:38"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "4:38", sources: [ sources/up-front-works-epce-5176 ] }
      - { value: "4:42", sources: [ sources/musicbrainz-release-epce-5176 ] }
    adopted: "4:38"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/i-know/205711259?i=205711298" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5176, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5176, supports: [ duration ] }
updated: 2026-12-06
---
