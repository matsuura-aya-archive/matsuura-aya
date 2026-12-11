---
id: recordings/marui-taiyo-winter-version
type: recording
name: { ja: 丸い太陽-winter ver.-, kana: null, romaji: Marui Taiyo ~Winter Version~, en: null }
external_ids: { musicbrainz: 7d5e3b6d-8024-4f1d-91d5-16e2460d3aef }
work: works/marui-taiyo
version: other
version_label: winter ver.
duration: "4:58"
artist_credit:
  text: 太陽とシスコムーン
  parts:
    - { ref: groups/taiyo-to-ciscomoon, as: 太陽とシスコムーン }
credits:
  - { role: arranger, as: 小西貴雄&下町兄弟 }
conflicts:
  - field: duration
    values:
      - { value: "4:58", sources: [ sources/up-front-works-epde-1065 ] }
      - { value: "5:02", sources: [ sources/musicbrainz-release-epde-1065 ] }
    adopted: "4:58"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1065, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1065, supports: [ duration ] }
updated: 2026-12-11
---
