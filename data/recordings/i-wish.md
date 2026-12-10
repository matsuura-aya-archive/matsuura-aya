---
id: recordings/i-wish
type: recording
name: { ja: I WISH, kana: null, romaji: I WISH, en: null }
external_ids: { musicbrainz: 2ea7dc0c-ec4f-4048-b28a-17d073545287 }
work: works/i-wish
version: original
version_label: null
duration: "4:45"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/kono-shin, as: 河野伸 }
conflicts:
  - field: duration
    values:
      - { value: "4:45", sources: [ sources/up-front-works-epce-5070 ] }
      - { value: "4:48", sources: [ sources/musicbrainz-release-epce-5070 ] }
    adopted: "4:45"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5070, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5070, supports: [ duration ] }
updated: 2026-12-10
---
