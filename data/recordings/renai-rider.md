---
id: recordings/renai-rider
type: recording
name: { ja: 恋愛♥ライダー, kana: null, romaji: Ren'ai ♥ Rider, en: null }
external_ids: { musicbrainz: df303670-d923-4630-b30f-955439573099 }
work: works/renai-rider
version: original
version_label: null
duration: "3:54"
artist_credit:
  text: Buono!
  parts:
    - { ref: groups/buono, as: Buono! }
credits:
  - { role: arranger, ref: people/nishikawa-susumu, as: 西川進 }
conflicts:
  - field: duration
    values:
      - { value: "3:54", sources: [ sources/up-front-works-epce-5590 ] }
      - { value: "3:56", sources: [ sources/musicbrainz-release-epce-5590 ] }
    adopted: "3:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5590, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5590, supports: [ duration ] }
updated: 2026-12-09
---
