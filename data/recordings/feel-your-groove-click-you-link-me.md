---
id: recordings/feel-your-groove-click-you-link-me
type: recording
name: { ja: Feel Your Groove, kana: null, romaji: Feel Your Groove, en: null }
external_ids: { musicbrainz: ed2b4542-83f0-4663-86ce-d90368e4cbce }
work: works/feel-your-groove
version: other
version_label: null
duration: "3:31"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/saito-yuya, as: 斎藤悠弥 }
  - { role: arranger, ref: people/takegami-yoshinari, as: 竹上良成, note: ホーンアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "3:31", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "3:36", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "3:31"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/feel-your-groove/403423701?i=403423703" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ version, duration ] }
updated: 2026-12-06
---
