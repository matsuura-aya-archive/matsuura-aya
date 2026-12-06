---
id: recordings/good-bye-natsuo-instrumental
type: recording
name: { ja: GOOD BYE 夏男(Instrumental), kana: null, romaji: GOOD BYE Natsuo (Instrumental), en: null }
external_ids: { musicbrainz: 1379ab19-ed0c-426c-b437-eeeb138c0e1a }
work: works/good-bye-natsuo
version: instrumental
version_label: Instrumental
duration: "4:18"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:18", sources: [ sources/up-front-works-epce-5216 ] }
      - { value: "4:17", sources: [ sources/musicbrainz-release-epce-5216 ] }
    adopted: "4:18"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/good-bye-%E5%A4%8F%E7%94%B7-instrumental/206239361?i=206239870" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5216, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5216, supports: [ duration ] }
updated: 2026-12-06
---
