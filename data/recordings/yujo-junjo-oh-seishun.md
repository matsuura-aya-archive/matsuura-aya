---
id: recordings/yujo-junjo-oh-seishun
type: recording
name: { ja: 友情 純情 oh 青春, kana: null, romaji: Yujo Junjo oh Seishun, en: null }
external_ids: { musicbrainz: e0a7f0bb-0807-441f-97b8-b039f75994de }
work: works/yujo-junjo-oh-seishun
version: original
version_label: null
duration: "3:35"
artist_credit:
  text: Berryz工房
  parts:
    - { ref: groups/berryz-kobo, as: Berryz工房 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:35", sources: [ sources/up-front-works-pkcp-5130 ] }
      - { value: "3:38", sources: [ sources/musicbrainz-release-pkcp-5130 ] }
    adopted: "3:35"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5130, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5130, supports: [ duration ] }
updated: 2026-12-09
---
