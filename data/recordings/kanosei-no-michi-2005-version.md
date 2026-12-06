---
id: recordings/kanosei-no-michi-2005-version
type: recording
name: { ja: 可能性の道(2005 Version), kana: null, romaji: Kanosei no Michi (2005 version), en: null }
external_ids: { musicbrainz: 7d51cdab-64e4-4f79-a199-af5643cad73a }
work: works/kanosei-no-michi
version: other
version_label: 2005 Version
duration: "4:40"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:40", sources: [ sources/up-front-works-epce-5362 ] }
      - { value: "4:41", sources: [ sources/musicbrainz-release-epce-5362 ] }
    adopted: "4:40"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%8F%AF%E8%83%BD%E6%80%A7%E3%81%AE%E9%81%93-2005-version/80269673?i=80269670" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5362, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5362, supports: [ duration ] }
updated: 2026-12-06
---
