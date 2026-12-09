---
id: recordings/22sai-no-watashi
type: recording
name: { ja: 22歳の私, kana: null, romaji: 22sai no Watashi, en: null }
external_ids: { musicbrainz: 6f1bfd12-5c55-4906-8850-c7df6cc0107b }
work: works/22sai-no-watashi
version: original
version_label: null
duration: "4:56"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:56", sources: [ sources/up-front-works-hkcn-50012 ] }
      - { value: "4:59", sources: [ sources/musicbrainz-release-hkcn-50012 ] }
    adopted: "4:56"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50012, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50012, supports: [ duration ] }
updated: 2026-12-09
---
