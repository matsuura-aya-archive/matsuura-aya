---
id: recordings/iku-zyx-fly-high
type: recording
name: { ja: 行くZYX! FLY HIGH, kana: null, romaji: Iku ZYX! FLY HIGH, en: null }
external_ids: { musicbrainz: d3d611c7-4322-44e4-b992-aa65d165f43f }
work: works/iku-zyx-fly-high
version: original
version_label: null
duration: "5:03"
artist_credit:
  text: ZYX
  parts:
    - { ref: groups/zyx, as: ZYX }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "5:03", sources: [ sources/up-front-works-pkcp-5025 ] }
      - { value: "5:06", sources: [ sources/musicbrainz-release-pkcp-5025 ] }
    adopted: "5:03"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5025, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5025, supports: [ duration ] }
updated: 2026-12-09
---
