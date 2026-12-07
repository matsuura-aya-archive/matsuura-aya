---
id: recordings/odekake-scarlet-jazz-version
type: recording
name: { ja: お出かけスカーレット(Jazz Version), kana: null, romaji: Odekake Scarlet (jazz version), en: null }
external_ids: { musicbrainz: b20ea61a-dd67-41fd-95ba-046798e849ed }
work: works/odekake-scarlet-jazz-version
version: original
version_label: null
duration: "1:33"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/yuasa-koichi, as: 湯浅公一 }
conflicts:
  - field: duration
    values:
      - { value: "1:33", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:36", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:33"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-04
---
