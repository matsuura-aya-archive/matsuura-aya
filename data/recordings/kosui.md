---
id: recordings/kosui
type: recording
name: { ja: 香水, kana: null, romaji: Kosui, en: null }
external_ids: { musicbrainz: 426a8787-f9d2-4111-9a52-edf8bb4e441d }
work: works/kosui
version: original
version_label: null
duration: "4:34"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "4:34", sources: [ sources/up-front-works-epce-5180 ] }
      - { value: "4:38", sources: [ sources/musicbrainz-release-epce-5180 ] }
    adopted: "4:34"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5180, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5180, supports: [ duration ] }
updated: 2026-12-08
---
