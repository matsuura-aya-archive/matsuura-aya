---
id: recordings/chuo-kaisatsu
type: recording
name: { ja: 中央改札, kana: ちゅうおうかいさつ, romaji: Chuo Kaisatsu, en: null }
external_ids: { musicbrainz: fa6bb386-158a-4855-ab0c-e594e0fc12e3 }
work: works/chuo-kaisatsu
version: original
version_label: null
duration: "4:32"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yanagisawa-hideki, as: 柳沢英樹 }
conflicts:
  - field: duration
    values:
      - { value: "4:32", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "4:39", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "4:32"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E4%B8%AD%E5%A4%AE%E6%94%B9%E6%9C%AD/301603301?i=301603327" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
