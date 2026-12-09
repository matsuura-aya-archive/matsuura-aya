---
id: recordings/manatsu-no-kosen
type: recording
name: { ja: 真夏の光線, kana: null, romaji: Manatsu no Kosen, en: null }
external_ids: { musicbrainz: 9ed37dc5-2f79-4c9f-827f-3226cab329f7 }
work: works/manatsu-no-kosen
version: original
version_label: null
duration: "5:07"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "5:07", sources: [ sources/up-front-works-epde-1033 ] }
      - { value: "5:10", sources: [ sources/musicbrainz-release-epde-1033 ] }
    adopted: "5:07"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1033, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1033, supports: [ duration ] }
updated: 2026-12-09
---
