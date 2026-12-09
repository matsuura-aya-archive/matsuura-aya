---
id: recordings/aruiteru
type: recording
name: { ja: 歩いてる, kana: null, romaji: Aruiteru, en: null }
external_ids: { musicbrainz: 86711d3c-8f7e-420d-8e25-ad3fb8f9d651 }
work: works/aruiteru
version: original
version_label: null
duration: "4:54"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:54", sources: [ sources/up-front-works-epce-5433 ] }
      - { value: "4:57", sources: [ sources/musicbrainz-release-epce-5433 ] }
    adopted: "4:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5433, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5433, supports: [ duration ] }
updated: 2026-12-09
---
