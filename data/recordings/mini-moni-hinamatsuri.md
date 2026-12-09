---
id: recordings/mini-moni-hinamatsuri
type: recording
name: { ja: ミニモニ。ひなまつり！, kana: null, romaji: mini-moni. Hinamatsuri!, en: null }
external_ids: { musicbrainz: 783393cb-b048-48df-a4d0-0ed2e8709f72 }
work: works/mini-moni-hinamatsuri
version: original
version_label: null
duration: "3:39"
artist_credit:
  text: ミニモニ。
  parts:
    - { ref: groups/minimoni, as: ミニモニ。 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "3:39", sources: [ sources/up-front-works-epce-5140 ] }
      - { value: "3:43", sources: [ sources/musicbrainz-release-epce-5140 ] }
    adopted: "3:39"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5140, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5140, supports: [ duration ] }
updated: 2026-12-09
---
