---
id: recordings/hatsukoi
type: recording
name: { ja: 初恋, kana: はつこい, romaji: Hatsukoi, en: null }
external_ids: { musicbrainz: 3aeacb89-e278-4211-982e-d2aa6757c464 }
work: works/hatsukoi
version: original
version_label: null
duration: "4:57"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:57", sources: [ sources/up-front-works-epce-5278 ] }
      - { value: "5:03", sources: [ sources/musicbrainz-release-epce-5278 ] }
    adopted: "4:57"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%88%9D%E6%81%8B/1704598067?i=1704598070" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5278, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5278, supports: [ duration ] }
updated: 2026-12-06
---
