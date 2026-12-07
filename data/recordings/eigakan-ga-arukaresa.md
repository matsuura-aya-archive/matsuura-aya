---
id: recordings/eigakan-ga-arukaresa
type: recording
name: { ja: 映画館があるからさ！, kana: えいがかんがあるからさ, romaji: Eigakan ga Arukaresa!, en: null }
external_ids: { musicbrainz: 33fba6d6-822f-455a-95f8-00600790cf5b }
work: works/eigakan-ga-arukaresa
version: original
version_label: null
duration: "1:27"
artist_credit:
  text: 松浦亜弥・柴田あゆみ
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "・" }
    - { ref: people/shibata-ayumi, as: 柴田あゆみ }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "1:27", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:30", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:27"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
