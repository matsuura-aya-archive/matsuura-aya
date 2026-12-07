---
id: recordings/dearest-click-you-link-me
type: recording
name: { ja: dearest., kana: null, romaji: dearest., en: null }
external_ids: { musicbrainz: 3b50cde3-4d6b-4fce-871f-1ae6a44109b9 }
work: works/dearest
version: other
version_label: null
duration: "5:47"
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
      - { value: "5:47", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "5:53", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "5:47"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/dearest/403423701?i=403423711" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ version, duration ] }
updated: 2026-12-06
---
