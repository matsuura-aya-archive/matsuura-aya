---
id: recordings/michi-naru-mirai-e
type: recording
name: { ja: 未知なる未来へ, kana: null, romaji: Michi Naru Mirai e, en: null }
external_ids: { musicbrainz: 8d41df00-4f77-4f23-a4a9-b92d3202db52 }
work: works/michi-naru-mirai-e
version: original
version_label: null
duration: "3:20"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "3:20", sources: [ sources/up-front-works-epce-5489 ] }
      - { value: "3:23", sources: [ sources/musicbrainz-release-epce-5489 ] }
    adopted: "3:20"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5489, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5489, supports: [ duration ] }
updated: 2026-12-09
---
