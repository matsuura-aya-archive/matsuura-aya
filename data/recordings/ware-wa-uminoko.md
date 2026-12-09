---
id: recordings/ware-wa-uminoko
type: recording
name: { ja: われはうみのこ, kana: null, romaji: Ware wa Uminoko, en: null }
external_ids: { musicbrainz: cd652c31-d97e-4de5-b9d9-4403bb027b52 }
work: works/ware-wa-uminoko
version: original
version_label: null
duration: "2:11"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/yamao-masato, as: 山尾正人 }
conflicts:
  - field: duration
    values:
      - { value: "2:11", sources: [ sources/up-front-works-pkcp-5005 ] }
      - { value: "2:15", sources: [ sources/musicbrainz-release-pkcp-5005 ] }
    adopted: "2:11"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5005, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5005, supports: [ duration ] }
updated: 2026-12-09
---
