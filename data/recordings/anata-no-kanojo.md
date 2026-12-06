---
id: recordings/anata-no-kanojo
type: recording
name: { ja: あなたの彼女, kana: あなたのかのじょ, romaji: Anata no Kanojo, en: null }
external_ids: { musicbrainz: f9c2205b-af05-41d6-996d-17b33a501435 }
work: works/anata-no-kanojo
version: original
version_label: null
duration: "4:40"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:40", sources: [ sources/up-front-works-epce-5195 ] }
      - { value: "4:42", sources: [ sources/musicbrainz-release-epce-5195 ] }
    adopted: "4:40"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%82%E3%81%AA%E3%81%9F%E3%81%AE%E5%BD%BC%E5%A5%B3/193327549?i=193328242" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5195, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5195, supports: [ duration ] }
updated: 2026-12-06
---
