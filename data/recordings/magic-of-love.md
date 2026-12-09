---
id: recordings/magic-of-love
type: recording
name: { ja: Magic of Love, kana: null, romaji: Magic of Love, en: null }
external_ids: { musicbrainz: 0ff3d909-1bd9-49b9-9973-d350586c0fb5 }
work: works/magic-of-love
version: original
version_label: null
duration: "5:22"
artist_credit:
  text: 太陽とシスコムーン
  parts:
    - { ref: groups/taiyo-to-ciscomoon, as: 太陽とシスコムーン }
credits:
  - { role: other, as: 村山晋一郎, note: 編曲 }
  - { role: arranger, ref: people/murayama-tatsuya, as: 村山達哉, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "5:22", sources: [ sources/up-front-works-epce-5028 ] }
      - { value: "5:24", sources: [ sources/musicbrainz-release-epce-5028 ] }
    adopted: "5:22"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5028, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5028, supports: [ duration ] }
updated: 2026-12-09
---
