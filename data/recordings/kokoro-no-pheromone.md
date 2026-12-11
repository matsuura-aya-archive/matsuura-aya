---
id: recordings/kokoro-no-pheromone
type: recording
name: { ja: 心のフェロモン, kana: null, romaji: Kokoro no Pheromone, en: null }
external_ids: { musicbrainz: 416233ba-f437-4d3f-8294-a6004f2ce517 }
work: works/kokoro-no-pheromone
version: original
version_label: null
duration: "3:42"
artist_credit:
  text: シェキドル
  parts:
    - { as: シェキドル }
credits:
  - { role: arranger, ref: people/tsunku, as: つんく }
conflicts:
  - field: duration
    values:
      - { value: "3:42", sources: [ sources/up-front-works-spre-9002 ] }
      - { value: "3:43", sources: [ sources/musicbrainz-release-spre-9002 ] }
    adopted: "3:42"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-spre-9002, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-spre-9002, supports: [ duration ] }
updated: 2026-12-11
---
