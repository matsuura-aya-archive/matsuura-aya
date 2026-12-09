---
id: recordings/come-together
type: recording
name: { ja: Come Together, kana: null, romaji: Come Together, en: null }
external_ids: { musicbrainz: 5220ae15-e384-4d5d-9a2d-4126f3fc1b7c }
work: works/come-together
version: original
version_label: null
duration: "4:36"
artist_credit:
  text: 音楽ガッタス
  parts:
    - { ref: groups/ongaku-gatas, as: 音楽ガッタス }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:36", sources: [ sources/up-front-works-epce-5590 ] }
      - { value: "4:39", sources: [ sources/musicbrainz-release-epce-5590 ] }
    adopted: "4:36"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5590, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5590, supports: [ duration ] }
updated: 2026-12-09
---
