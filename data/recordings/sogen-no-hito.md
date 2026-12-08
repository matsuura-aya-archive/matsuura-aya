---
id: recordings/sogen-no-hito
type: recording
name: { ja: 草原の人, kana: そうげんのひと, romaji: Sogen no Hito, en: null }
external_ids: { musicbrainz: 8033b831-a11f-4a26-82b9-b9b7276db62f }
work: works/sogen-no-hito
version: original
version_label: null
duration: "5:09"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
  - { role: arranger, ref: people/gen-ittetsu, as: 弦一徹, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "5:09", sources: [ sources/up-front-works-epce-5191 ] }
      - { value: "5:12", sources: [ sources/musicbrainz-release-epce-5191 ] }
    adopted: "5:09"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E8%8D%89%E5%8E%9F%E3%81%AE%E4%BA%BA/205880242?i=205880244", youtube: "https://www.youtube.com/watch?v=YhmSHlsDUn4" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5191, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5191, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
