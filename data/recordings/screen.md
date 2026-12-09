---
id: recordings/screen
type: recording
name: { ja: スクリーン, kana: null, romaji: Screen, en: null }
external_ids: { musicbrainz: 35ef312a-b83a-4f9f-9bbd-e007c82a9df8 }
work: works/screen
version: original
version_label: null
duration: "4:49"
artist_credit:
  text: 安倍なつみ
  parts:
    - { ref: people/abe-natsumi, as: 安倍なつみ }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "4:49", sources: [ sources/up-front-works-hkcn-50067 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-hkcn-50067 ] }
    adopted: "4:49"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50067, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50067, supports: [ duration ] }
updated: 2026-12-09
---
