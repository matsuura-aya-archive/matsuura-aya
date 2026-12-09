---
id: recordings/ai-ai-daiko
type: recording
name: { ja: 相愛太鼓, kana: null, romaji: Ai Ai Daiko, en: null }
external_ids: { musicbrainz: 6028ebe3-9523-41bf-8201-5e1587149c4b }
work: works/ai-ai-daiko
version: original
version_label: null
duration: "5:12"
artist_credit:
  text: 前田有紀
  parts:
    - { ref: people/maeda-yuki, as: 前田有紀 }
credits:
  - { role: arranger, as: 南郷達也 }
conflicts:
  - field: duration
    values:
      - { value: "5:12", sources: [ sources/up-front-works-pkcp-2028 ] }
      - { value: "5:14", sources: [ sources/musicbrainz-release-pkcp-2028 ] }
    adopted: "5:12"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-2028, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-2028, supports: [ duration ] }
updated: 2026-12-09
---
