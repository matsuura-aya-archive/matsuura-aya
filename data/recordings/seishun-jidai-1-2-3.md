---
id: recordings/seishun-jidai-1-2-3
type: recording
name: { ja: 青春時代 1.2.3！, kana: null, romaji: Seishun Jidai 1.2.3!, en: null }
external_ids: { musicbrainz: b04cfdf5-2eb0-4f4b-a087-796dfa498d5d }
work: works/seishun-jidai-1-2-3
version: original
version_label: null
duration: "5:22"
artist_credit:
  text: プッチモニ
  parts:
    - { ref: groups/petitmoni, as: プッチモニ }
credits:
  - { role: arranger, ref: people/maejima-yasuaki, as: 前嶋康明 }
conflicts:
  - field: duration
    values:
      - { value: "5:22", sources: [ sources/up-front-works-epce-5065 ] }
      - { value: "5:25", sources: [ sources/musicbrainz-release-epce-5065 ] }
    adopted: "5:22"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5065, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5065, supports: [ duration ] }
updated: 2026-12-11
---
