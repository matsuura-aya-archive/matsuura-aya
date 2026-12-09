---
id: recordings/tokyo-michikusa
type: recording
name: { ja: 東京みちくさ, kana: null, romaji: Tokyo Michikusa, en: null }
external_ids: { musicbrainz: a7125b0d-0c14-40a4-932c-2a1f26f4a1b3 }
work: works/tokyo-michikusa
version: original
version_label: null
duration: "3:53"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:53", sources: [ sources/up-front-works-hkcn-50034 ] }
      - { value: "3:55", sources: [ sources/musicbrainz-release-hkcn-50034 ] }
    adopted: "3:53"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50034, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50034, supports: [ duration ] }
updated: 2026-12-09
---
