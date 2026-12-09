---
id: recordings/hapi-hapi-sunday
type: recording
name: { ja: はぴ☆はぴ サンデー！, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: cd1e60f5-746a-4408-b6f4-f83403ec5750 }
work: works/hapi-hapi-sunday
version: original
version_label: null
duration: "3:41"
artist_credit:
  text: 月島きらり starring 久住小春
  parts:
    - { ref: people/kusumi-koharu, as: 月島きらり starring 久住小春 }
credits:
  - { role: arranger, ref: people/maeyamada-kenichi, as: 前山田健一 }
conflicts:
  - field: duration
    values:
      - { value: "3:41", sources: [ sources/up-front-works-epce-5615 ] }
      - { value: "3:46", sources: [ sources/musicbrainz-release-epce-5615 ] }
    adopted: "3:41"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/musicbrainz-artist-tsukishima-kirari, supports: [artist_credit] }
  - { ref: sources/up-front-works-epce-5615, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5615, supports: [ duration ] }
updated: 2026-12-09
---
