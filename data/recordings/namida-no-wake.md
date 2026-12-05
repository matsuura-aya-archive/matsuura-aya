---
id: recordings/namida-no-wake
type: recording
name: { ja: 涙のわけ, kana: なみだのわけ, romaji: Namida no Wake, en: null }
external_ids: { musicbrainz: 2fc56070-7bf4-413a-b10f-ca3ab4248c93 }
work: works/namida-no-wake
version: original
version_label: null
duration: "4:05"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/akira, as: AKIRA }
conflicts:
  - field: duration
    values:
      - { value: "4:05", sources: [ sources/up-front-works-epce-5259 ] }
      - { value: "4:08", sources: [ sources/musicbrainz-release-epce-5259 ] }
    adopted: "4:05"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5259, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5259, supports: [ duration ] }
updated: 2026-12-05
---
