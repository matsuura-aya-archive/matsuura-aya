---
id: recordings/hitori-click-you-link-me
type: recording
name: { ja: ひとり, kana: ひとり, romaji: null, en: null }
external_ids: { musicbrainz: f8c61a47-3430-4a40-ae16-c5ed7da75354 }
work: works/hitori
version: other
version_label: null
duration: "3:39"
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
      - { value: "3:39", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "3:46", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "3:39"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%B2%E3%81%A8%E3%82%8A/403423701?i=403423713" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ version, duration ] }
updated: 2026-12-06
---
