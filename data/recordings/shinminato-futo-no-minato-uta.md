---
id: recordings/shinminato-futo-no-minato-uta
type: recording
name: { ja: 新港埠頭の港唄, kana: null, romaji: Shinminato Futo no Minato Uta, en: null }
external_ids: { musicbrainz: 671a092e-0b4d-43f9-a82b-94ddd6f8ef14 }
work: works/shinminato-futo-no-minato-uta
version: original
version_label: null
duration: "0:49"
artist_credit:
  text: 松浦亜弥・加藤紀子・アンサンブル
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "・" }
    - { as: 加藤紀子, join: "・" }
    - { as: アンサンブル }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "0:49", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "0:52", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "0:49"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
