---
id: recordings/naichau-kamo
type: recording
name: { ja: 泣いちゃうかも, kana: null, romaji: Naichau Kamo, en: null }
external_ids: { musicbrainz: d5956d94-c003-4f83-9a97-d36f5acd7722 }
work: works/naichau-kamo
version: original
version_label: null
duration: "4:33"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/okubo-kaoru, as: 大久保薫 }
conflicts:
  - field: duration
    values:
      - { value: "4:33", sources: [ sources/up-front-works-epce-5618 ] }
      - { value: "4:35", sources: [ sources/musicbrainz-release-epce-5618 ] }
    adopted: "4:33"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5618, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5618, supports: [ duration ] }
updated: 2026-12-09
---
