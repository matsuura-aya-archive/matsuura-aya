---
id: recordings/denwa-matteimasu
type: recording
name: { ja: 電話待っています, kana: null, romaji: Denwa Matteimasu, en: null }
external_ids: { musicbrainz: 28233a97-a62b-4f84-a0a2-dd82d2331f08 }
work: works/denwa-matteimasu
version: original
version_label: null
duration: "3:48"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/funayama-motoki, as: 船山基紀 }
conflicts:
  - field: duration
    values:
      - { value: "3:48", sources: [ sources/up-front-works-epce-5077 ] }
      - { value: "3:51", sources: [ sources/musicbrainz-release-epce-5077 ] }
    adopted: "3:48"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5077, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5077, supports: [ duration ] }
updated: 2026-12-11
---
