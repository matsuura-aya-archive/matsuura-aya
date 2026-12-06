---
id: recordings/momoiro-kataomoi-instrumental
type: recording
name: { ja: ♡桃色片想い♡(Instrumental), kana: null, romaji: Momoiro Kataomoi (Instrumental), en: null }
external_ids: { musicbrainz: 2a74eb20-85c7-4d68-bdad-3fd17e5d301e }
work: works/momoiro-kataomoi
version: instrumental
version_label: Instrumental
duration: "4:19"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:19", sources: [ sources/up-front-works-epce-5141 ] }
      - { value: "4:18", sources: [ sources/musicbrainz-release-epce-5141 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%A1%83%E8%89%B2%E7%89%87%E6%83%B3%E3%81%84-instrumental/187180224?i=187180973" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5141, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5141, supports: [ duration ] }
updated: 2026-12-06
---
