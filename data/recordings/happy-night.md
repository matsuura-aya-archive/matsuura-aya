---
id: recordings/happy-night
type: recording
name: { ja: Happy Night, kana: null, romaji: Happy Night, en: null }
external_ids: { musicbrainz: f5e0ddbb-e001-4e02-be26-bd8b0f69bfcd }
work: works/happy-night
version: original
version_label: null
duration: "5:10"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "5:10", sources: [ sources/up-front-works-epde-1020 ] }
      - { value: "5:11", sources: [ sources/musicbrainz-release-epde-1020 ] }
    adopted: "5:10"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1020, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1020, supports: [ duration ] }
updated: 2026-12-10
---
