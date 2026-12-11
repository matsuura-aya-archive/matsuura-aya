---
id: recordings/koi-no-dance-site
type: recording
name: { ja: 恋のダンスサイト, kana: null, romaji: Koi no Dance Site, en: null }
external_ids: { musicbrainz: c81dc45d-11aa-478d-9b00-0454aaf0efe2 }
work: works/koi-no-dance-site
version: original
version_label: null
duration: "4:27"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, as: ダンス☆マン }
conflicts:
  - field: duration
    values:
      - { value: "4:27", sources: [ sources/up-front-works-epde-1067 ] }
      - { value: "4:31", sources: [ sources/musicbrainz-release-epde-1067 ] }
    adopted: "4:27"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1067, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1067, supports: [ duration ] }
updated: 2026-12-11
---
