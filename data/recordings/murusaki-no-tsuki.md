---
id: recordings/murusaki-no-tsuki
type: recording
name: { ja: 紫の月, kana: むらさきのつき, romaji: Murusaki no Tsuki, en: null }
external_ids: { musicbrainz: da930fe6-f331-4450-b66a-bae0c5686c4e }
work: works/murusaki-no-tsuki
version: original
version_label: null
duration: "1:48"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "1:48", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:51", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:48"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
