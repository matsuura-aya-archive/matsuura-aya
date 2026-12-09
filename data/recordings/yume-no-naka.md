---
id: recordings/yume-no-naka
type: recording
name: { ja: 夢の中, kana: null, romaji: Yume no Naka, en: null }
external_ids: { musicbrainz: 0d971352-ad74-480b-97a7-75fbab501300 }
work: works/yume-no-naka
version: original
version_label: null
duration: "4:59"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/maejima-yasuaki, as: 前嶋康明 }
conflicts:
  - field: duration
    values:
      - { value: "4:59", sources: [ sources/up-front-works-epce-5002 ] }
      - { value: "5:00", sources: [ sources/musicbrainz-release-epce-5002 ] }
    adopted: "4:59"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5002, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5002, supports: [ duration ] }
updated: 2026-12-09
---
