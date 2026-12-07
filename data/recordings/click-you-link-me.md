---
id: recordings/click-you-link-me
type: recording
name: { ja: Click you Link me, kana: null, romaji: Click you Link me, en: null }
external_ids: { musicbrainz: 69fbbde8-dedd-4b63-ba36-93b7e5e0c925 }
work: works/click-you-link-me
version: original
version_label: null
duration: "4:17"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
  - { role: arranger, ref: people/takegami-yoshinari, as: 竹上良成, note: ホーンアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:17", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "4:24", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "4:17"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/click-you-link-me/403423701?i=403423707" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ duration ] }
updated: 2026-12-06
---
