---
id: recordings/osaka-koi-no-uta
type: recording
name: { ja: 大阪 恋の歌, kana: null, romaji: Osaka Koi no Uta, en: null }
external_ids: { musicbrainz: 064e2de4-da0d-4b23-a17e-6f9960c5a265 }
work: works/osaka-koi-no-uta
version: original
version_label: null
duration: "4:12"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:12", sources: [ sources/up-front-works-epce-5364 ] }
      - { value: "4:15", sources: [ sources/musicbrainz-release-epce-5364 ] }
    adopted: "4:12"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5364, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5364, supports: [ duration ] }
updated: 2026-12-09
---
