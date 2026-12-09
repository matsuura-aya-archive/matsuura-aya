---
id: recordings/boogie-train-03-instrumental
type: recording
name: { ja: ブギートレイン'03(Instrumental), kana: null, romaji: Boogie Train '03 (Instrumental), en: null }
external_ids: { musicbrainz: 96e063bc-c1b3-47be-8573-5963658d5716 }
work: works/boogie-train-03
version: instrumental
version_label: Instrumental
duration: "4:19"
artist_credit:
  text: 藤本美貴
  parts:
    - { ref: people/fujimoto-miki, as: 藤本美貴 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:19", sources: [ sources/up-front-works-hkcn-50008 ] }
      - { value: "4:20", sources: [ sources/musicbrainz-release-hkcn-50008 ] }
    adopted: "4:19"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-hkcn-50008, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-hkcn-50008, supports: [ duration ] }
updated: 2026-12-08
---
