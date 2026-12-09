---
id: recordings/ai-no-bakayaro
type: recording
name: { ja: 愛のバカやろう, kana: null, romaji: Ai no Bakayaro, en: null }
external_ids: { musicbrainz: 444a0838-316a-492a-b88c-e1deed35507b }
work: works/ai-no-bakayaro
version: original
version_label: null
duration: "4:44"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:44", sources: [ sources/up-front-works-epce-5100 ] }
      - { value: "4:45", sources: [ sources/musicbrainz-release-epce-5100 ] }
    adopted: "4:44"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5100, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5100, supports: [ duration ] }
updated: 2026-12-09
---
