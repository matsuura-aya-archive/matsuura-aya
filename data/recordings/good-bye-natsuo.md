---
id: recordings/good-bye-natsuo
type: recording
name: { ja: GOOD BYE 夏男, kana: null, romaji: GOOD BYE Natsuo, en: null }
external_ids: { musicbrainz: 55e5b739-2a48-4573-ae5b-04718d948bf5 }
work: works/good-bye-natsuo
version: original
version_label: null
duration: "4:17"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:17", sources: [ sources/up-front-works-epce-5216 ] }
      - { value: "4:20", sources: [ sources/musicbrainz-release-epce-5216 ] }
    adopted: "4:17"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/good-bye-%E5%A4%8F%E7%94%B7/206239361?i=206239386", youtube: "https://www.youtube.com/watch?v=z58_bAhiWcc" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5216, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5216, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
