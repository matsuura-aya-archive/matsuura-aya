---
id: recordings/kakumei-chikku-kiss
type: recording
name: { ja: 革命チックKISS, kana: null, romaji: Kakumei Chikku Kiss, en: null }
external_ids: { musicbrainz: 2a255a57-0267-4751-8645-8f3c76c7c503 }
work: works/kakumei-chikku-kiss
version: original
version_label: null
duration: "3:33"
artist_credit:
  text: カントリー娘。
  parts:
    - { ref: groups/country-musume, as: カントリー娘。 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:33", sources: [ sources/up-front-works-epce-5421 ] }
      - { value: "3:35", sources: [ sources/musicbrainz-release-epce-5421 ] }
    adopted: "3:33"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5421, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5421, supports: [ duration ] }
updated: 2026-12-09
---
