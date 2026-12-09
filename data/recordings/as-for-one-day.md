---
id: recordings/as-for-one-day
type: recording
name: { ja: AS FOR ONE DAY, kana: null, romaji: AS FOR ONE DAY, en: null }
external_ids: { musicbrainz: ef720e91-443e-4968-a11c-ab355f6452c1 }
work: works/as-for-one-day
version: original
version_label: null
duration: "4:16"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/gen-ittetsu, as: 弦一徹, note: 鈴木Daichi秀行 ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:16", sources: [ sources/up-front-works-epce-5208 ] }
      - { value: "4:19", sources: [ sources/musicbrainz-release-epce-5208 ] }
    adopted: "4:16"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5208, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5208, supports: [ duration ] }
updated: 2026-12-09
---
