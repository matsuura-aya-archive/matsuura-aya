---
id: recordings/koko-ni-iru-ze
type: recording
name: { ja: ここにいるぜぇ！, kana: null, romaji: Koko ni Iru Ze!, en: null }
external_ids: { musicbrainz: e9d505a4-c451-4bf2-a7eb-a066929a7f1e }
work: works/koko-ni-iru-ze
version: original
version_label: null
duration: "4:25"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/gen-ittetsu, as: 弦 一徹, note: 鈴木Daichi秀行 ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:25", sources: [ sources/up-front-works-epce-5182 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-epce-5182 ] }
    adopted: "4:25"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5182, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5182, supports: [ duration ] }
updated: 2026-12-09
---
