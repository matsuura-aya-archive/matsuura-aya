---
id: recordings/never-forget
type: recording
name: { ja: Never Forget, kana: null, romaji: Never Forget, en: null }
external_ids: { musicbrainz: d215aab7-237a-482b-9f3d-784a9bc7ca31 }
work: works/never-forget
version: original
version_label: null
duration: "4:33"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/konishi-takao, as: 小西貴雄 }
conflicts:
  - field: duration
    values:
      - { value: "4:33", sources: [ sources/up-front-works-epde-1020 ] }
      - { value: "4:37", sources: [ sources/musicbrainz-release-epde-1020 ] }
    adopted: "4:33"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1020, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1020, supports: [ duration ] }
updated: 2026-12-09
---
