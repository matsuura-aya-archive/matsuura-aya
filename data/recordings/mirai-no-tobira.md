---
id: recordings/mirai-no-tobira
type: recording
name: { ja: 未来の扉, kana: null, romaji: Mirai no Tobira, en: null }
external_ids: { musicbrainz: c6e51117-9f4e-42d9-8068-7ef1bf5a433e }
work: works/mirai-no-tobira
version: original
version_label: null
duration: "4:09"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/imai-ryosuke, as: 今井了介 }
conflicts:
  - field: duration
    values:
      - { value: "4:09", sources: [ sources/up-front-works-epce-5002 ] }
      - { value: "4:12", sources: [ sources/musicbrainz-release-epce-5002 ] }
    adopted: "4:09"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5002, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5002, supports: [ duration ] }
updated: 2026-12-09
---
