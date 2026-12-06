---
id: recordings/egao-ni-namida
type: recording
name: { ja: 笑顔に涙～THANK YOU! DEAR MY FRIENDS～, kana: null, romaji: Egao ni Namida ~thank You! Dear My Friends~, en: null }
external_ids: { musicbrainz: 17213e37-dee3-4637-aee6-2c8a8b5da597 }
work: works/egao-ni-namida
version: original
version_label: null
duration: "4:46"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "4:46", sources: [ sources/up-front-works-epce-5136 ] }
      - { value: "4:48", sources: [ sources/musicbrainz-release-epce-5136 ] }
    adopted: "4:46"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%AC%91%E9%A1%94%E3%81%AB%E6%B6%99-thank-you-dear-my-friends/193327116?i=193328311" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5136, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5136, supports: [ duration ] }
updated: 2026-12-06
---
