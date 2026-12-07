---
id: recordings/kekkon-shinai-futari
type: recording
name: { ja: 結婚しない二人, kana: けっこんしないふたり, romaji: Kekkon Shinai Futari, en: null }
external_ids: { musicbrainz: e54b3c90-4240-4192-965e-7a45920b23ea }
work: works/kekkon-shinai-futari
version: original
version_label: null
duration: "5:55"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/araki-keiroku, as: 荒木啓六 }
  - { role: arranger, ref: people/takegami-yoshinari, as: 竹上良成, note: ブラスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "5:55", sources: [ sources/up-front-works-epce-5611 ] }
      - { value: "6:00", sources: [ sources/musicbrainz-release-epce-5611 ] }
    adopted: "5:55"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%B5%90%E5%A9%9A%E3%81%97%E3%81%AA%E3%81%84%E4%BA%8C%E4%BA%BA/301603301?i=301603304" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5611, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5611, supports: [ duration ] }
updated: 2026-12-06
---
