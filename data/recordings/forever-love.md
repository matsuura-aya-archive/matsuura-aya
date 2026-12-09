---
id: recordings/forever-love
type: recording
name: { ja: FOREVER LOVE, kana: null, romaji: FOREVER LOVE, en: null }
external_ids: { musicbrainz: 487cd923-25e3-4717-861a-5dfa3ea83c00 }
work: works/forever-love
version: original
version_label: null
duration: "4:04"
artist_credit:
  text: ℃-ute
  parts:
    - { ref: groups/c-ute, as: ℃-ute }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:04", sources: [ sources/up-front-works-epce-5586 ] }
      - { value: "4:07", sources: [ sources/musicbrainz-release-epce-5586 ] }
    adopted: "4:04"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5586, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5586, supports: [ duration ] }
updated: 2026-12-09
---
