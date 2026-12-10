---
id: recordings/wakkyanai-z
type: recording
name: { ja: わっきゃない(Z), kana: null, romaji: Wakkyanai (Z), en: null }
external_ids: { musicbrainz: c8acf710-40e3-41b0-9538-a46ea65cf4d8 }
work: works/wakkyanai-z
version: original
version_label: null
duration: "3:36"
artist_credit:
  text: ℃-ute
  parts:
    - { ref: groups/c-ute, as: ℃-ute }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:36", sources: [ sources/up-front-works-tgcs-3512 ] }
      - { value: "3:39", sources: [ sources/musicbrainz-release-tgcs-3512 ] }
    adopted: "3:36"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-tgcs-3512, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-tgcs-3512, supports: [ duration ] }
updated: 2026-12-10
---
