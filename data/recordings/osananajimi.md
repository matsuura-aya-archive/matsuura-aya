---
id: recordings/osananajimi
type: recording
name: { ja: 幼なじみ, kana: null, romaji: Osananajimi, en: null }
external_ids: { musicbrainz: d4ccbe42-9024-4f47-9401-4b2ae75245fe }
work: works/osananajimi
version: original
version_label: null
duration: "4:20"
artist_credit:
  text: 藤本美貴
  parts:
    - { ref: people/fujimoto-miki, as: 藤本美貴 }
credits:
  - { role: arranger, ref: people/tatoo, as: TATOO }
conflicts:
  - field: duration
    values:
      - { value: "4:20", sources: [ sources/up-front-works-hkcn-50005 ] }
      - { value: "4:23", sources: [ sources/musicbrainz-release-hkcn-50005 ] }
    adopted: "4:20"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50005, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50005, supports: [ duration ] }
updated: 2026-12-11
---
