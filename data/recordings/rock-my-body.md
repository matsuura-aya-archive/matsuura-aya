---
id: recordings/rock-my-body
type: recording
name: { ja: Rock My Body, kana: null, romaji: Rock My Body, en: null }
external_ids: { musicbrainz: 348aa1da-58d7-45d9-8b31-f3e39db9a55a }
work: works/rock-my-body
version: original
version_label: null
duration: "4:21"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/uesugi-hiroshi, as: 上杉洋史 }
conflicts:
  - field: duration
    values:
      - { value: "4:21", sources: [ sources/up-front-works-epce-5440 ] }
      - { value: "4:23", sources: [ sources/musicbrainz-release-epce-5440 ] }
    adopted: "4:21"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5440, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5440, supports: [ duration ] }
updated: 2026-12-04
---
