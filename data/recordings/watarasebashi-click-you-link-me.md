---
id: recordings/watarasebashi-click-you-link-me
type: recording
name: { ja: 渡良瀬橋, kana: わたらせばし, romaji: null, en: null }
external_ids: { musicbrainz: 8e178dac-8903-4a8b-a386-c55f35268bd4 }
work: works/watarasebashi
version: other
version_label: null
duration: "3:42"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:42", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "3:48", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "3:42"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%B8%A1%E8%89%AF%E7%80%AC%E6%A9%8B/403423701?i=403423710" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ version, duration ] }
updated: 2026-12-06
---
