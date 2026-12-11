---
id: recordings/melon-kinenbi-no-theme-op
type: recording
name: { ja: メロン記念日のテーマ(OP), kana: null, romaji: Melon Kinenbi no Theme, en: null }
external_ids: { musicbrainz: 67601325-a676-4dd7-83aa-6b5ffc4d97db }
work: works/melon-kinenbi-no-theme
version: other
version_label: OP
duration: "0:23"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "0:23", sources: [ sources/up-front-works-epce-5205 ] }
      - { value: "0:24", sources: [ sources/musicbrainz-release-epce-5205 ] }
    adopted: "0:23"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5205, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5205, supports: [ duration ] }
updated: 2026-12-11
---
