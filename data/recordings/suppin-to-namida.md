---
id: recordings/suppin-to-namida
type: recording
name: { ja: スッピンと涙。, kana: null, romaji: Suppin to Namida., en: null }
external_ids: { musicbrainz: b15bee63-8487-41c2-aa31-ddcad0f228a8 }
work: works/suppin-to-namida
version: original
version_label: null
duration: "4:35"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
  - { role: arranger, as: つんく＆鈴木俊介, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:35", sources: [ sources/up-front-works-pkcp-5054 ] }
      - { value: "4:37", sources: [ sources/musicbrainz-release-pkcp-5054 ] }
    adopted: "4:35"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5054, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5054, supports: [ duration ] }
updated: 2026-12-09
---
