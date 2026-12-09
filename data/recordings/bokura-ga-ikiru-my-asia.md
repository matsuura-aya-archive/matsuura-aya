---
id: recordings/bokura-ga-ikiru-my-asia
type: recording
name: { ja: 僕らが生きる MY ASIA, kana: null, romaji: Bokura ga Ikiru MY ASIA, en: null }
external_ids: { musicbrainz: 20f83fe9-c140-434b-b3dc-b21b0e46cf03 }
work: works/bokura-ga-ikiru-my-asia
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
      - { value: "4:00", sources: [ sources/up-front-works-epce-5448 ] }
      - { value: "4:03", sources: [ sources/musicbrainz-release-epce-5448 ] }
    adopted: "4:00"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5448, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5448, supports: [ duration ] }
updated: 2026-12-09
---
