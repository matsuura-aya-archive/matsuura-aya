---
id: recordings/pittari-shitai-xmas
type: recording
name: { ja: ぴったりしたいX'mas!, kana: null, romaji: Pittari Shitai X'mas!, en: null }
external_ids: { musicbrainz: cd021373-4f2b-4c95-a3bc-ca9d7b12572b }
work: works/pittari-shitai-xmas
version: original
version_label: null
duration: "3:32"
artist_credit:
  text: プッチモニ
  parts:
    - { ref: groups/petitmoni, as: プッチモニ }
credits:
  - { role: arranger, ref: people/sakai-mikio, as: 酒井ミキオ }
conflicts:
  - field: duration
    values:
      - { value: "3:32", sources: [ sources/up-front-works-epce-5127 ] }
      - { value: "3:35", sources: [ sources/musicbrainz-release-epce-5127 ] }
    adopted: "3:32"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5127, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5127, supports: [ duration ] }
updated: 2026-12-09
---
