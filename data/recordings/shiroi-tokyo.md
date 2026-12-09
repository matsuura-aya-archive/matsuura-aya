---
id: recordings/shiroi-tokyo
type: recording
name: { ja: 白いTOKYO, kana: null, romaji: Shiroi TOKYO, en: null }
external_ids: { musicbrainz: cfeac8d2-5d92-4f96-87e0-9b97da2c91a6 }
work: works/shiroi-tokyo
version: original
version_label: null
duration: "4:09"
artist_credit:
  text: ZYX
  parts:
    - { ref: groups/zyx, as: ZYX }
credits:
  - { role: arranger, ref: people/hirata-shoichiro, as: 平田祥一郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:09", sources: [ sources/up-front-works-pkcp-5033 ] }
      - { value: "4:11", sources: [ sources/musicbrainz-release-pkcp-5033 ] }
    adopted: "4:09"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5033, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5033, supports: [ duration ] }
updated: 2026-12-09
---
