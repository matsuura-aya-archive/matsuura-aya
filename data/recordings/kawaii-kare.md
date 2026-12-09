---
id: recordings/kawaii-kare
type: recording
name: { ja: かわいい彼, kana: null, romaji: Kawaii Kare, en: null }
external_ids: { musicbrainz: 4169450d-c9d2-4d38-a82d-291aad413afe }
work: works/kawaii-kare
version: original
version_label: null
duration: "4:16"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/morio-takashi, as: 守尾崇 }
conflicts:
  - field: duration
    values:
      - { value: "4:16", sources: [ sources/up-front-works-epce-5250 ] }
      - { value: "4:19", sources: [ sources/musicbrainz-release-epce-5250 ] }
    adopted: "4:16"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5250, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5250, supports: [ duration ] }
updated: 2026-12-09
---
