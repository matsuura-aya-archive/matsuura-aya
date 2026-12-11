---
id: recordings/koi-ga-suteki-na-kisetsu
type: recording
name: { ja: 恋がステキな季節, kana: null, romaji: Koi ga Suteki na Kisetsu, en: null }
external_ids: { musicbrainz: f870e534-3229-4fe7-a40c-9fa3dc25db84 }
work: works/koi-ga-suteki-na-kisetsu
version: original
version_label: null
duration: "4:27"
artist_credit:
  text: カントリー娘。
  parts:
    - { ref: groups/country-musume, as: カントリー娘。 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:27", sources: [ sources/up-front-works-spre-005 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-spre-005 ] }
    adopted: "4:27"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-spre-005, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-spre-005, supports: [ duration ] }
updated: 2026-12-11
---
