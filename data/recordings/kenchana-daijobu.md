---
id: recordings/kenchana-daijobu
type: recording
name: { ja: ケンチャナ ～大丈夫～, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 720404bf-d9f6-4277-92a5-21aea113cecc }
work: works/kenchana-daijobu
version: original
version_label: null
duration: "4:07"
artist_credit:
  text: 前田有紀
  parts:
    - { ref: people/maeda-yuki, as: 前田有紀 }
credits:
  - { role: arranger, ref: people/yano-tatsumi, as: 矢野立美 }
conflicts:
  - field: duration
    values:
      - { value: "4:07", sources: [ sources/up-front-works-pkcp-2043 ] }
      - { value: "4:10", sources: [ sources/musicbrainz-release-pkcp-2043 ] }
    adopted: "4:07"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-2043, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-2043, supports: [ duration ] }
updated: 2026-12-09
---
