---
id: recordings/yattaroze
type: recording
name: { ja: やったろうぜ！, kana: null, romaji: Yattaroze!, en: null }
external_ids: { musicbrainz: 08010aef-fe9c-4aad-afbd-a7ba6c4884e4 }
work: works/yattaroze
version: original
version_label: null
duration: "3:54"
artist_credit:
  text: 音楽ガッタス
  parts:
    - { ref: groups/ongaku-gatas, as: 音楽ガッタス }
credits:
  - { role: arranger, as: ダンス☆マン }
conflicts:
  - field: duration
    values:
      - { value: "3:54", sources: [ sources/up-front-works-epce-5523 ] }
      - { value: "3:56", sources: [ sources/musicbrainz-release-epce-5523 ] }
    adopted: "3:54"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5523, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5523, supports: [ duration ] }
updated: 2026-12-09
---
