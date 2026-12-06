---
id: recordings/get-up-rapper-version
type: recording
name: { ja: GET UP!ラッパー(松浦 Version), kana: null, romaji: GET UP! Rapper (Matsuura Version), en: null }
external_ids: { musicbrainz: 7dbfe06a-ccc6-489f-96b2-5a332ddae5b3 }
work: works/get-up-rapper
version: other
version_label: 松浦 Version
duration: "3:41"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "3:41", sources: [ sources/up-front-works-epce-5259 ] }
      - { value: "3:44", sources: [ sources/musicbrainz-release-epce-5259 ] }
    adopted: "3:41"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/get-up-%E3%83%A9%E3%83%83%E3%83%91%E3%83%BC-%E6%9D%BE%E6%B5%A6-version/195403942?i=195405465" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5259, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5259, supports: [ duration ] }
updated: 2026-12-06
---
