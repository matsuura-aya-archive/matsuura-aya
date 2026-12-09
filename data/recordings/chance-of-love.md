---
id: recordings/chance-of-love
type: recording
name: { ja: チャンス of LOVE, kana: null, romaji: Chance of LOVE, en: null }
external_ids: { musicbrainz: f587c0bb-bd7b-4ccc-8e1b-cc7882df6fef }
work: works/chance-of-love
version: original
version_label: null
duration: "4:48"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:48", sources: [ sources/up-front-works-epce-5212 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-epce-5212 ] }
    adopted: "4:48"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5212, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5212, supports: [ duration ] }
updated: 2026-12-09
---
