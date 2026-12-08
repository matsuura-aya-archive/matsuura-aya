---
id: recordings/rescue-rescue
type: recording
name: { ja: レスキュー！レスキュー！, kana: れすきゅーれすきゅー, romaji: Rescue! Rescue!, en: null }
external_ids: { musicbrainz: 1af0c8fb-9632-44ce-841b-22edb1b8c639 }
work: works/rescue-rescue
version: original
version_label: null
duration: "4:08"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/komorita-minoru, as: コモリタミノル }
conflicts:
  - field: duration
    values:
      - { value: "4:08", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:14", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:08"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%AC%E3%82%B9%E3%82%AD%E3%83%A5%E3%83%BC-%E3%83%AC%E3%82%B9%E3%82%AD%E3%83%A5%E3%83%BC/301603301?i=301603323" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
