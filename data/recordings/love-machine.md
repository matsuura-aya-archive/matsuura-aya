---
id: recordings/love-machine
type: recording
name: { ja: LOVEマシーン, kana: null, romaji: LOVE Machine, en: null }
external_ids: { musicbrainz: ee0733c8-bf6a-426c-96c6-1dcb3b32cd17 }
work: works/love-machine
version: original
version_label: null
duration: "5:00"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, as: ダンス☆マン }
conflicts:
  - field: duration
    values:
      - { value: "5:00", sources: [ sources/up-front-works-epde-1052 ] }
      - { value: "5:03", sources: [ sources/musicbrainz-release-epde-1052 ] }
    adopted: "5:00"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1052, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1052, supports: [ duration ] }
updated: 2026-12-08
---
