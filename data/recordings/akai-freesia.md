---
id: recordings/akai-freesia
type: recording
name: { ja: 赤いフリージア, kana: null, romaji: Akai Freesia, en: null }
external_ids: { musicbrainz: 042eb7b6-bb78-43a1-b1dd-0020388ab287 }
work: works/akai-freesia
version: original
version_label: null
duration: "3:58"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "3:58", sources: [ sources/up-front-works-epce-5194 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epce-5194 ] }
    adopted: "3:58"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5194, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5194, supports: [ duration ] }
updated: 2026-12-08
---
