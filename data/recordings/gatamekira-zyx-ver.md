---
id: recordings/gatamekira-zyx-ver
type: recording
name: { ja: ガタメキラ(ZYX Ver.), kana: null, romaji: Gatamekira (ZYX Ver.), en: null }
external_ids: { musicbrainz: bdb264ce-4aef-4315-85fe-f38b1f8b0997 }
work: works/gatamekira
version: other
version_label: ZYX Ver.
duration: "4:52"
artist_credit:
  text: ZYX
  parts:
    - { ref: groups/zyx, as: ZYX }
credits:
  - { role: arranger, ref: people/sho-1, as: SHO-1 }
conflicts:
  - field: duration
    values:
      - { value: "4:52", sources: [ sources/up-front-works-pkcp-5025 ] }
      - { value: "4:56", sources: [ sources/musicbrainz-release-pkcp-5025 ] }
    adopted: "4:52"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-pkcp-5025, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-pkcp-5025, supports: [ duration ] }
updated: 2026-12-09
---
