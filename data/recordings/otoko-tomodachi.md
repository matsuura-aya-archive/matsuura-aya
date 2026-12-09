---
id: recordings/otoko-tomodachi
type: recording
name: { ja: 男友達, kana: null, romaji: Otoko Tomodachi, en: null }
external_ids: { musicbrainz: d147063e-a181-4926-9c0b-bfb65e6d642c }
work: works/otoko-tomodachi
version: original
version_label: null
duration: "4:02"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:02", sources: [ sources/up-front-works-epce-5149 ] }
      - { value: "4:04", sources: [ sources/musicbrainz-release-epce-5149 ] }
    adopted: "4:02"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5149, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5149, supports: [ duration ] }
updated: 2026-12-09
---
