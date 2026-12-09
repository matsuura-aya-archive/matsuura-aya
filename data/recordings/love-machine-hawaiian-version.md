---
id: recordings/love-machine-hawaiian-version
type: recording
name: { ja: LOVEマシーン(ハワイアン Version), kana: null, romaji: null, en: null }
external_ids: { musicbrainz: b843e51d-c2bf-4d62-8224-e4a455d38b8b }
work: works/love-machine
version: other
version_label: ハワイアン Version
duration: "4:35"
artist_credit:
  text: 高木ブーとモーニング娘。・ココナッツ娘。・藤本美貴・石井リカ
  parts:
    - { as: 高木ブーとモーニング娘。, join: ・ }
    - { ref: groups/coconuts-musume, as: ココナッツ娘。, join: ・ }
    - { ref: people/fujimoto-miki, as: 藤本美貴, join: ・ }
    - { ref: people/ishii-rika, as: 石井リカ }
credits:
  - { role: arranger, ref: people/yonemitsu-ryo, as: 米光亮 }
conflicts:
  - field: duration
    values:
      - { value: "4:35", sources: [ sources/up-front-works-epce-5167 ] }
      - { value: "4:38", sources: [ sources/musicbrainz-release-epce-5167 ] }
    adopted: "4:35"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5167, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5167, supports: [ duration ] }
updated: 2026-12-08
---
