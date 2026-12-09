---
id: recordings/joshi-kashimashi-monogatari
type: recording
name: { ja: 女子かしまし物語, kana: null, romaji: Joshi Kashimashi Monogatari, en: null }
external_ids: { musicbrainz: 16da70a7-87d4-4fa6-80b4-3fea87c38766 }
work: works/joshi-kashimashi-monogatari
version: original
version_label: null
duration: "5:57"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "5:57", sources: [ sources/up-front-works-epce-5303 ] }
      - { value: "6:01", sources: [ sources/musicbrainz-release-epce-5303 ] }
    adopted: "5:57"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5303, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5303, supports: [ duration ] }
updated: 2026-12-09
---
