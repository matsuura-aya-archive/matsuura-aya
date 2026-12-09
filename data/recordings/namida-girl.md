---
id: recordings/namida-girl
type: recording
name: { ja: 涙GIRL, kana: null, romaji: Namida GIRL, en: null }
external_ids: { musicbrainz: e1e9eabc-05d5-4fb7-aeef-80cc4eb29c48 }
work: works/namida-girl
version: original
version_label: null
duration: "3:41"
artist_credit:
  text: 藤本美貴
  parts:
    - { ref: people/fujimoto-miki, as: 藤本美貴 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:41", sources: [ sources/up-front-works-hkcn-50009 ] }
      - { value: "3:44", sources: [ sources/musicbrainz-release-hkcn-50009 ] }
    adopted: "3:41"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50009, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50009, supports: [ duration ] }
updated: 2026-12-09
---
