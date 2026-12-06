---
id: recordings/motokare
type: recording
name: { ja: 元彼, kana: null, romaji: Motokare, en: null }
external_ids: { musicbrainz: eefeaece-6620-45c3-b231-fcc5deb49547 }
work: works/motokare
version: original
version_label: null
duration: "4:02"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "4:02", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "4:02"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%85%83%E5%BD%BC/193327549?i=193330154" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
