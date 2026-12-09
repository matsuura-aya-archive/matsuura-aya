---
id: recordings/wow-wow-wow
type: recording
name: { ja: WOW WOW WOW, kana: null, romaji: WOW WOW WOW, en: null }
external_ids: { musicbrainz: a442454c-1095-429e-9a67-98fd5f0ed81b }
work: works/wow-wow-wow
version: original
version_label: null
duration: "4:03"
artist_credit:
  text: プッチモニ
  parts:
    - { ref: groups/petitmoni, as: プッチモニ }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:03", sources: [ sources/up-front-works-epce-5258 ] }
      - { value: "4:05", sources: [ sources/musicbrainz-release-epce-5258 ] }
    adopted: "4:03"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5258, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5258, supports: [ duration ] }
updated: 2026-12-09
---
