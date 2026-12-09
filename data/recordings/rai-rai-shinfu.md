---
id: recordings/rai-rai-shinfu
type: recording
name: { ja: 来来！「幸福」, kana: null, romaji: Rai Rai! "Shinfu", en: null }
external_ids: { musicbrainz: c467e5e6-0547-4071-9e59-19bb4848e7b4 }
work: works/rai-rai-shinfu
version: original
version_label: null
duration: "3:02"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/tanaka-nao, as: 田中直 }
conflicts:
  - field: duration
    values:
      - { value: "3:02", sources: [ sources/up-front-works-pkcp-5049 ] }
      - { value: "3:05", sources: [ sources/musicbrainz-release-pkcp-5049 ] }
    adopted: "3:02"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5049, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5049, supports: [ duration ] }
updated: 2026-12-09
---
