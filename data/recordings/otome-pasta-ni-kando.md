---
id: recordings/otome-pasta-ni-kando
type: recording
name: { ja: 乙女 パスタに感動, kana: null, romaji: Otome Pasta ni Kando, en: null }
external_ids: { musicbrainz: 6c36bf8d-3db9-4b5a-864b-c14bd9593566 }
work: works/otome-pasta-ni-kando
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: タンポポ
  parts:
    - { ref: groups/tanpopo, as: タンポポ }
credits:
  - { role: arranger, ref: people/nagai-rui, as: 永井ルイ }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-epce-5060 ] }
      - { value: "4:34", sources: [ sources/musicbrainz-release-epce-5060 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5060, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5060, supports: [ duration ] }
updated: 2026-12-09
---
