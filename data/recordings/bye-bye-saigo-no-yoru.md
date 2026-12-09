---
id: recordings/bye-bye-saigo-no-yoru
type: recording
name: { ja: BYE BYE 最後の夜, kana: null, romaji: BYE BYE Saigo no Yoru, en: null }
external_ids: { musicbrainz: 6c3cfb96-8f57-4885-adb7-4be930b4ade0 }
work: works/bye-bye-saigo-no-yoru
version: original
version_label: null
duration: "3:33"
artist_credit:
  text: カントリー娘。に石川梨華(モーニング娘。)
  parts:
    - { ref: groups/country-musume, as: カントリー娘。, join: に }
    - { ref: people/ishikawa-rika, as: 石川梨華(モーニング娘。) }
credits:
  - { role: arranger, ref: people/sakai-mikio, as: 酒井ミキオ }
conflicts:
  - field: duration
    values:
      - { value: "3:33", sources: [ sources/up-front-works-epce-5421 ] }
      - { value: "3:36", sources: [ sources/musicbrainz-release-epce-5421 ] }
    adopted: "3:33"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5421, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5421, supports: [ duration ] }
updated: 2026-12-09
---
