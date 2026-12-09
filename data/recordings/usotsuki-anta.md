---
id: recordings/usotsuki-anta
type: recording
name: { ja: ウソつきあんた, kana: null, romaji: Usotsuki Anta, en: null }
external_ids: { musicbrainz: 978f7eca-565a-436c-83d9-f213cb354021 }
work: works/usotsuki-anta
version: original
version_label: null
duration: "4:00"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:00", sources: [ sources/up-front-works-epce-5002 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epce-5002 ] }
    adopted: "4:00"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5002, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5002, supports: [ duration ] }
updated: 2026-12-09
---
