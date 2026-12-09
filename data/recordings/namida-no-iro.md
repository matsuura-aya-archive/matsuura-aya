---
id: recordings/namida-no-iro
type: recording
name: { ja: 涙の色, kana: null, romaji: Namida no Iro, en: null }
external_ids: { musicbrainz: 67bf4fde-30a5-4a5b-903c-d6fc3561e644 }
work: works/namida-no-iro
version: original
version_label: null
duration: "4:29"
artist_credit:
  text: ℃-ute
  parts:
    - { ref: groups/c-ute, as: ℃-ute }
credits:
  - { role: arranger, ref: people/fujisawa-yoshiaki, as: 藤澤慶昌 }
conflicts:
  - field: duration
    values:
      - { value: "4:29", sources: [ sources/up-front-works-epce-5553 ] }
      - { value: "4:32", sources: [ sources/musicbrainz-release-epce-5553 ] }
    adopted: "4:29"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5553, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5553, supports: [ duration ] }
updated: 2026-12-09
---
