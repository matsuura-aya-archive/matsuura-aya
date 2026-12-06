---
id: recordings/shall-we-love-version
type: recording
name: { ja: SHALL WE LOVE？(松浦Version), kana: null, romaji: SHALL WE LOVE? (Matsuura Version), en: null }
external_ids: { musicbrainz: 1e0e9594-dade-4634-ae06-a53163212999 }
work: works/shall-we-love
version: other
version_label: 松浦Version
duration: "4:44"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:44", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "4:47", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "4:44"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/shall-we-love-%E6%9D%BE%E6%B5%A6version/193327549?i=193329108" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
