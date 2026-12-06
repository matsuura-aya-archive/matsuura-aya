---
id: recordings/100kai-no-kiss-instrumental
type: recording
name: { ja: 100回のKISS(Instrumental), kana: null, romaji: 100kai no Kiss (Instrumental), en: null }
external_ids: { musicbrainz: d67913c0-7497-49a2-8900-26aef51acd10 }
work: works/100kai-no-kiss
version: instrumental
version_label: Instrumental
duration: "4:35"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:35", sources: [ sources/up-front-works-epce-5128 ] }
      - { value: "4:36", sources: [ sources/musicbrainz-release-epce-5128 ] }
    adopted: "4:35"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/100%E5%9B%9E%E3%81%AEkiss-instrumental/187178859?i=187179735" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5128, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5128, supports: [ duration ] }
updated: 2026-12-06
---
