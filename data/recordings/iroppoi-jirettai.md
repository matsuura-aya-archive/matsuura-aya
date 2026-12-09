---
id: recordings/iroppoi-jirettai
type: recording
name: { ja: 色っぽい じれったい, kana: null, romaji: Iroppoi Jirettai, en: null }
external_ids: { musicbrainz: a28afd0b-e28d-491a-ab45-81261ba7448f }
work: works/iroppoi-jirettai
version: original
version_label: null
duration: "4:19"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:19", sources: [ sources/up-front-works-epce-5371 ] }
      - { value: "4:22", sources: [ sources/musicbrainz-release-epce-5371 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5371, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5371, supports: [ duration ] }
updated: 2026-12-09
---
