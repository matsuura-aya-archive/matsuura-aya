---
id: recordings/daite-hold-on-me
type: recording
name: { ja: 抱いてHOLD ON ME!, kana: null, romaji: Daite Hold on Me!, en: null }
external_ids: { musicbrainz: b06efda9-abb9-4909-9a1f-d305659b7375 }
work: works/daite-hold-on-me
version: original
version_label: null
duration: "4:21"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/maejima-yasuaki, as: 前嶋康明 }
conflicts:
  - field: duration
    values:
      - { value: "4:21", sources: [ sources/up-front-works-epce-5089 ] }
      - { value: "4:24", sources: [ sources/musicbrainz-release-epce-5089 ] }
    adopted: "4:21"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5089, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5089, supports: [ duration ] }
updated: 2026-12-08
---
