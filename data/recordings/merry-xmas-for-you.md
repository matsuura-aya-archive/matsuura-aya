---
id: recordings/merry-xmas-for-you
type: recording
name: { ja: MERRY X'MAS FOR YOU, kana: null, romaji: MERRY X'MAS FOR YOU, en: null }
external_ids: { musicbrainz: 848360c7-c607-409c-9810-4f478c60ed8d }
work: works/merry-xmas-for-you
version: original
version_label: null
duration: "3:54"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:54", sources: [ sources/up-front-works-epce-5128 ] }
      - { value: "3:58", sources: [ sources/musicbrainz-release-epce-5128 ] }
    adopted: "3:54"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/merry-xmas-for-you/187178859?i=187179321" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5128, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5128, supports: [ duration ] }
updated: 2026-12-06
---
