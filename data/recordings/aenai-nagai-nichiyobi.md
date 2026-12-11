---
id: recordings/aenai-nagai-nichiyobi
type: recording
name: { ja: 会えない長い日曜日, kana: null, romaji: Aenai Nagai Nichiyobi, en: null }
external_ids: { musicbrainz: f275296d-746d-40d5-a84d-64b574ae5d1a }
work: works/aenai-nagai-nichiyobi
version: original
version_label: null
duration: "3:50"
artist_credit:
  text: 藤本美貴
  parts:
    - { ref: people/fujimoto-miki, as: 藤本美貴 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "3:50", sources: [ sources/up-front-works-hkcn-50001 ] }
      - { value: "3:53", sources: [ sources/musicbrainz-release-hkcn-50001 ] }
    adopted: "3:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50001, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50001, supports: [ duration ] }
updated: 2026-12-11
---
