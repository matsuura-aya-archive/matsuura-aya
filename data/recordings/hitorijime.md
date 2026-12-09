---
id: recordings/hitorijime
type: recording
name: { ja: ひとりじめ, kana: null, romaji: Hitorijime, en: null }
external_ids: { musicbrainz: 5f6711b3-477c-4789-a229-7dad12f31f3a }
work: works/hitorijime
version: original
version_label: null
duration: "4:35"
artist_credit:
  text: 美勇伝
  parts:
    - { ref: groups/miyuden, as: 美勇伝 }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:35", sources: [ sources/up-front-works-pkcp-5055 ] }
      - { value: "4:37", sources: [ sources/musicbrainz-release-pkcp-5055 ] }
    adopted: "4:35"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5055, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5055, supports: [ duration ] }
updated: 2026-12-09
---
