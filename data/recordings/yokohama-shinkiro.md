---
id: recordings/yokohama-shinkiro
type: recording
name: { ja: 横浜蜃気楼, kana: null, romaji: Yokohama Shinkiro, en: null }
external_ids: { musicbrainz: 3e7322ab-92c2-43b8-8399-e495c964b213 }
work: works/yokohama-shinkiro
version: original
version_label: null
duration: "3:20"
artist_credit:
  text: 後藤真希
  parts:
    - { ref: people/goto-maki, as: 後藤真希 }
credits:
  - { role: arranger, ref: people/nishida-masafumi, as: 西田昌史 }
conflicts:
  - field: duration
    values:
      - { value: "3:20", sources: [ sources/up-front-works-pkcp-5041 ] }
      - { value: "3:23", sources: [ sources/musicbrainz-release-pkcp-5041 ] }
    adopted: "3:20"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5041, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5041, supports: [ duration ] }
updated: 2026-12-09
---
