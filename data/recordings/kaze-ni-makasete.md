---
id: recordings/kaze-ni-makasete
type: recording
name: { ja: 風に任せて, kana: かぜにまかせて, romaji: Kaze ni Makasete, en: null }
external_ids: { musicbrainz: 84914c4f-12d4-4bf0-bbe4-e56a974ad030 }
work: works/kaze-ni-makasete
version: original
version_label: null
duration: "4:49"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: 柳沢英樹 }
conflicts:
  - field: duration
    values:
      - { value: "4:49", sources: [ sources/up-front-works-epce-5501 ] }
      - { value: "4:52", sources: [ sources/musicbrainz-release-epce-5501 ] }
    adopted: "4:49"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5501, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5501, supports: [ duration ] }
updated: 2026-12-05
---
