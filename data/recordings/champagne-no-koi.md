---
id: recordings/champagne-no-koi
type: recording
name: { ja: シャンパンの恋, kana: null, romaji: Champagne no Koi, en: null }
external_ids: { musicbrainz: 98a49bd1-c168-4c28-989f-971d9438b938 }
work: works/champagne-no-koi
version: original
version_label: null
duration: "5:02"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "5:02", sources: [ sources/up-front-works-epce-5334 ] }
      - { value: "5:05", sources: [ sources/musicbrainz-release-epce-5334 ] }
    adopted: "5:02"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5334, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5334, supports: [ duration ] }
updated: 2026-12-11
---
