---
id: recordings/your-song-seishun-sensei
type: recording
name: { ja: YOUR SONG ～青春宣誓～, kana: null, romaji: Your Song ~Seishun Sensei~, en: null }
external_ids: { musicbrainz: 97adaed2-8d0c-4627-b7de-40835428ffbd }
work: works/your-song-seishun-sensei
version: original
version_label: null
duration: "5:10"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "5:10", sources: [ sources/up-front-works-epce-5292 ] }
      - { value: "5:14", sources: [ sources/musicbrainz-release-epce-5292 ] }
    adopted: "5:10"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/your-song-%E9%9D%92%E6%98%A5%E5%AE%A3%E8%AA%93/1704597338?i=1704597339", youtube: "https://www.youtube.com/watch?v=cD6me0aRLRE" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5292, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5292, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
