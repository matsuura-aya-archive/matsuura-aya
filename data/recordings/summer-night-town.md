---
id: recordings/summer-night-town
type: recording
name: { ja: サマーナイトタウン, kana: null, romaji: Summer Night Town, en: null }
external_ids: { musicbrainz: 252727b6-8dbb-4d70-bc73-50ff36b156d4 }
work: works/summer-night-town
version: original
version_label: null
duration: "3:47"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/maejima-yasuaki, as: 前嶋 康明 }
conflicts:
  - field: duration
    values:
      - { value: "3:47", sources: [ sources/up-front-works-epde-1003 ] }
      - { value: "3:52", sources: [ sources/musicbrainz-release-epde-1003 ] }
    adopted: "3:47"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1003, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1003, supports: [ duration ] }
updated: 2026-12-09
---
