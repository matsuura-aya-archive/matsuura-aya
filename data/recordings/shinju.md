---
id: recordings/shinju
type: recording
name: { ja: 真珠, kana: しんじゅ, romaji: Shinju, en: null }
external_ids: { musicbrainz: 4036f6e7-924f-4ad0-8aa3-918b008d13bc }
work: works/shinju
version: original
version_label: null
duration: "4:46"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yasuoka-yoichiro, as: 安岡洋一郎 }
  - { role: arranger, ref: people/takegami-yoshinari, as: 竹上良成, note: ブラスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:46", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:53", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:46"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%9C%9F%E7%8F%A0/301603301?i=301603331" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
