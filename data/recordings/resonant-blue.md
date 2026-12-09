---
id: recordings/resonant-blue
type: recording
name: { ja: リゾナント ブルー, kana: null, romaji: Resonant Blue, en: null }
external_ids: { musicbrainz: fb535e44-d191-46a1-ab62-9347d8f3aca1 }
work: works/resonant-blue
version: original
version_label: null
duration: "4:50"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:50", sources: [ sources/up-front-works-epce-5540 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-epce-5540 ] }
    adopted: "4:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5540, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5540, supports: [ duration ] }
updated: 2026-12-09
---
