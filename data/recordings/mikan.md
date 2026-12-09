---
id: recordings/mikan
type: recording
name: { ja: みかん, kana: null, romaji: Mikan, en: null }
external_ids: { musicbrainz: f29f15b4-2d58-43ac-8d7b-e319d2ae5112 }
work: works/mikan
version: original
version_label: null
duration: "4:25"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:25", sources: [ sources/up-front-works-epce-5514 ] }
      - { value: "4:27", sources: [ sources/musicbrainz-release-epce-5514 ] }
    adopted: "4:25"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5514, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5514, supports: [ duration ] }
updated: 2026-12-09
---
