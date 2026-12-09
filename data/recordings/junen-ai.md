---
id: recordings/junen-ai
type: recording
name: { ja: 十年愛, kana: null, romaji: Junen Ai, en: null }
external_ids: { musicbrainz: ee567cf9-f632-41fb-bada-d65e8ba0448a }
work: works/junen-ai
version: original
version_label: null
duration: "3:14"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:14", sources: [ sources/up-front-works-epce-5448 ] }
      - { value: "3:18", sources: [ sources/musicbrainz-release-epce-5448 ] }
    adopted: "3:14"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5448, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5448, supports: [ duration ] }
updated: 2026-12-09
---
