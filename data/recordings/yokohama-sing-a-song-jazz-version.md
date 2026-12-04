---
id: recordings/yokohama-sing-a-song-jazz-version
type: recording
name: { ja: YOKOHAMA SING A SONG(Jazz Version), kana: null, romaji: YOKOHAMA SING A SONG (jazz version), en: null }
external_ids: { musicbrainz: 3c10a909-c326-4142-94e8-12c530aeaeb1 }
work: works/yokohama-sing-a-song-jazz-version
version: original
version_label: null
duration: "2:37"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "2:37", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "2:40", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "2:37"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-04
---
