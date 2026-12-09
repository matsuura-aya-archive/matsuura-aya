---
id: recordings/tokaikko-junjo
type: recording
name: { ja: 都会っ子 純情, kana: null, romaji: Tokaikko Junjo, en: null }
external_ids: { musicbrainz: 10bb544b-8659-4aa1-a1f5-f7819ffd72b0 }
work: works/tokaikko-junjo
version: original
version_label: null
duration: "4:17"
artist_credit:
  text: ℃-ute
  parts:
    - { ref: groups/c-ute, as: ℃-ute }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:17", sources: [ sources/up-front-works-epce-5502 ] }
      - { value: "4:19", sources: [ sources/musicbrainz-release-epce-5502 ] }
    adopted: "4:17"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5502, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5502, supports: [ duration ] }
updated: 2026-12-09
---
