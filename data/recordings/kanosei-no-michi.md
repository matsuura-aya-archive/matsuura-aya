---
id: recordings/kanosei-no-michi
type: recording
name: { ja: 可能性の道, kana: かのうせいのみち, romaji: Kanosei no Michi, en: null }
external_ids: { musicbrainz: 78b49137-d07c-495c-a23e-362d0c39999c }
work: works/kanosei-no-michi
version: original
version_label: null
duration: "3:39"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "3:39", sources: [ sources/up-front-works-epce-5259 ] }
      - { value: "3:41", sources: [ sources/musicbrainz-release-epce-5259 ] }
    adopted: "3:39"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5259, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5259, supports: [ duration ] }
updated: 2026-12-05
---
