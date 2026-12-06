---
id: recordings/watashi-no-yotei
type: recording
name: { ja: 私の予定, kana: わたしのよてい, romaji: Watashi no Yotei, en: null }
external_ids: { musicbrainz: 8a7b77e9-aa1d-4ba1-8c59-8dbdff02109f }
work: works/watashi-no-yotei
version: original
version_label: null
duration: "3:31"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:31", sources: [ sources/up-front-works-epce-5216 ] }
      - { value: "3:37", sources: [ sources/musicbrainz-release-epce-5216 ] }
    adopted: "3:31"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%A7%81%E3%81%AE%E4%BA%88%E5%AE%9A/206239361?i=206239687" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5216, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5216, supports: [ duration ] }
updated: 2026-12-06
---
