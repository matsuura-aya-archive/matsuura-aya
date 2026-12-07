---
id: recordings/ima-wa-let-it-be
type: recording
name: { ja: 今はレットイットビー, kana: いまはれっといっとびー, romaji: Ima wa Let it Be, en: null }
external_ids: { musicbrainz: 8130c246-31ef-49b0-8bf9-4fe6b0cc939a }
work: works/ima-wa-let-it-be
version: original
version_label: null
duration: "4:51"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: BULGE }
  - { role: arranger, ref: people/yanagisawa-hideki, as: 柳沢英樹 }
conflicts:
  - field: duration
    values:
      - { value: "4:51", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:54", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:51"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E4%BB%8A%E3%81%AF%E3%83%AC%E3%83%83%E3%83%88%E3%82%A4%E3%83%83%E3%83%88%E3%83%93%E3%83%BC/265261465?i=265261467" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-06
---
