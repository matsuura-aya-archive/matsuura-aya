---
id: recordings/hikkosenai-kimochi
type: recording
name: { ja: 引越せない気持, kana: ひっこせないきもち, romaji: Hikkosenai Kimochi, en: null }
external_ids: { musicbrainz: d97482a1-26aa-42a7-bae5-34f0bbca9d82 }
work: works/hikkosenai-kimochi
version: original
version_label: null
duration: "5:00"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yanagisawa-hideki, as: 柳沢英樹 }
conflicts:
  - field: duration
    values:
      - { value: "5:00", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "5:05", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "5:00"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%BC%95%E8%B6%8A%E3%81%9B%E3%81%AA%E3%81%84%E6%B0%97%E6%8C%81/265261465?i=265262485" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
