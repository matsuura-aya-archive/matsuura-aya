---
id: recordings/chokotto-love
type: recording
name: { ja: ちょこっとLOVE, kana: null, romaji: Chokotto Love, en: null }
external_ids: { musicbrainz: c33995cc-c0f1-4d86-bbe0-82111ab819da }
work: works/chokotto-love
version: original
version_label: null
duration: "4:00"
artist_credit:
  text: プッチモニ
  parts:
    - { ref: groups/petitmoni, as: プッチモニ }
credits:
  - { role: arranger, ref: people/matsubara-ken, as: 松原憲 }
conflicts:
  - field: duration
    values:
      - { value: "4:00", sources: [ sources/up-front-works-epde-1063 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epde-1063 ] }
    adopted: "4:00"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epde-1063, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epde-1063, supports: [ duration ] }
updated: 2026-12-09
---
