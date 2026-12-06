---
id: recordings/uchu-de-la-ta-ta
type: recording
name: { ja: 宇宙でLa Ta Ta, kana: null, romaji: Uchu de La Ta Ta, en: null }
external_ids: { musicbrainz: 46af2421-2060-429f-b366-8e2b47a13148 }
work: works/uchu-de-la-ta-ta
version: original
version_label: null
duration: "4:26"
artist_credit:
  text: 松浦亜弥with稲葉貴子
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "with" }
    - { ref: people/inaba-atsuko, as: 稲葉貴子 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "4:26", sources: [ sources/up-front-works-epce-5262 ] }
      - { value: "4:28", sources: [ sources/musicbrainz-release-epce-5262 ] }
    adopted: "4:26"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%AE%87%E5%AE%99%E3%81%A7la-ta-ta-%E6%9D%BE%E6%B5%A6%E4%BA%9C%E5%BC%A5with%E7%A8%B2%E8%91%89%E8%B2%B4%E5%AD%90/206239833?i=206239982" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5262, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5262, supports: [ duration ] }
updated: 2026-12-06
---
