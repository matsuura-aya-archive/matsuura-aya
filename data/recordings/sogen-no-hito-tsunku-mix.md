---
id: recordings/sogen-no-hito-tsunku-mix
type: recording
name: { ja: 草原の人(TSUNKU♂ Mix), kana: null, romaji: Sogen no Hito (TSUNKU mix), en: null }
external_ids: { musicbrainz: 1d5c3f31-0622-4455-b3da-76fddf206c27 }
work: works/sogen-no-hito
version: remix
version_label: TSUNKU♂ Mix
duration: "5:08"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: 鈴木Daichi秀行/ストリングスアレンジ:弦一徹 }
conflicts:
  - field: duration
    values:
      - { value: "5:08", sources: [ sources/up-front-works-epce-5362 ] }
      - { value: "5:10", sources: [ sources/musicbrainz-release-epce-5362 ] }
    adopted: "5:08"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5362, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5362, supports: [ duration ] }
updated: 2026-12-04
---
