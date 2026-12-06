---
id: recordings/enkyori-no-renai
type: recording
name: { ja: 遠距離の恋愛, kana: えんきょりのれんあい, romaji: Enkyori no Ren'ai, en: null }
external_ids: { musicbrainz: 1dfac156-8498-4f15-8969-749d273bf3f5 }
work: works/enkyori-no-renai
version: original
version_label: null
duration: "3:43"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/matsuo-kazuhiro, as: 松尾和博 }
conflicts:
  - field: duration
    values:
      - { value: "3:43", sources: [ sources/up-front-works-epce-5141 ] }
      - { value: "3:47", sources: [ sources/musicbrainz-release-epce-5141 ] }
    adopted: "3:43"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E9%81%A0%E8%B7%9D%E9%9B%A2%E3%81%AE%E6%81%8B%E6%84%9B/187180224?i=187180624" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5141, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5141, supports: [ duration ] }
updated: 2026-12-06
---
