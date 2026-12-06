---
id: recordings/yume
type: recording
name: { ja: 夢, kana: ゆめ, romaji: Yume, en: null }
external_ids: { musicbrainz: 785281f1-85c7-4d9e-8a89-cbb9364bbd95 }
work: works/yume
version: original
version_label: null
duration: "4:39"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:39", sources: [ sources/up-front-works-epce-5353 ] }
      - { value: "4:44", sources: [ sources/musicbrainz-release-epce-5353 ] }
    adopted: "4:39"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%A4%A2/1704758227?i=1704758229" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5353, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5353, supports: [ duration ] }
updated: 2026-12-06
---
