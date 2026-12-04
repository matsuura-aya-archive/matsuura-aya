---
id: recordings/hitori-single-version
type: recording
name: { ja: ひとり(single version), kana: null, romaji: Hitori (single version), en: null }
external_ids: { musicbrainz: c514b722-c53f-46c5-8305-07e30988c144 }
work: works/hitori
version: other
version_label: single version
duration: "3:37"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/nakano-yuta, as: 中野雄太 }
conflicts:
  - field: duration
    values:
      - { value: "3:37", sources: [ sources/up-front-works-epce-5558 ] }
      - { value: "3:42", sources: [ sources/musicbrainz-release-epce-5558 ] }
    adopted: "3:37"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5558, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5558, supports: [ duration ] }
updated: 2026-12-04
---
