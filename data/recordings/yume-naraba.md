---
id: recordings/yume-naraba
type: recording
name: { ja: 夢ならば, kana: null, romaji: Yume Naraba, en: null }
external_ids: { musicbrainz: 553ab0b8-c753-45f8-835a-6d0fbf5dfedf }
work: works/yume-naraba
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-hkcn-50025 ] }
      - { value: "4:33", sources: [ sources/musicbrainz-release-hkcn-50025 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50025, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50025, supports: [ duration ] }
updated: 2026-12-09
---
