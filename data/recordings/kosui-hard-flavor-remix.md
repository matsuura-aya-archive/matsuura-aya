---
id: recordings/kosui-hard-flavor-remix
type: recording
name: { ja: 香水(Hard Flavor Remix), kana: null, romaji: Kosui (Hard Flavor remix), en: null }
external_ids: { musicbrainz: 977ccbd4-059d-44dd-99c4-4dfbae067793 }
work: works/kosui
version: remix
version_label: Hard Flavor Remix
duration: "5:09"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, as: Remixed by 田中直 }
conflicts:
  - field: duration
    values:
      - { value: "5:09", sources: [ sources/up-front-works-epce-5439 ] }
      - { value: "5:10", sources: [ sources/musicbrainz-release-epce-5439 ] }
    adopted: "5:09"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5439, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5439, supports: [ duration ] }
updated: 2026-12-08
---
