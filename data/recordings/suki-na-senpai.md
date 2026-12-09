---
id: recordings/suki-na-senpai
type: recording
name: { ja: 好きな先輩, kana: null, romaji: Suki na Senpai, en: null }
external_ids: { musicbrainz: 9ab47716-222a-4e26-b0b0-1fee8fadef83 }
work: works/suki-na-senpai
version: original
version_label: null
duration: "3:17"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "3:17", sources: [ sources/up-front-works-epce-5149 ] }
      - { value: "3:20", sources: [ sources/musicbrainz-release-epce-5149 ] }
    adopted: "3:17"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5149, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5149, supports: [ duration ] }
updated: 2026-12-09
---
