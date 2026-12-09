---
id: recordings/morning-coffee-2002version
type: recording
name: { ja: モーニングコーヒー(2002version), kana: null, romaji: Morning Coffee (2002 version), en: null }
external_ids: { musicbrainz: 5aaff0c1-73d0-4593-9e14-dacb925c6532 }
work: works/morning-coffee
version: other
version_label: 2002version
duration: "4:29"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:29", sources: [ sources/up-front-works-epce-5143 ] }
      - { value: "4:34", sources: [ sources/musicbrainz-release-epce-5143 ] }
    adopted: "4:29"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5143, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5143, supports: [ duration ] }
updated: 2026-12-09
---
