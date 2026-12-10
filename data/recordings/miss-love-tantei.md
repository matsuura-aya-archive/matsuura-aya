---
id: recordings/miss-love-tantei
type: recording
name: { ja: Missラブ探偵, kana: null, romaji: Miss Love Tantei, en: null }
external_ids: { musicbrainz: 22134685-d26c-4113-b77e-96ec30930aee }
work: works/miss-love-tantei
version: original
version_label: null
duration: "3:19"
artist_credit:
  text: W
  parts:
    - { ref: groups/w, as: W }
credits:
  - { role: arranger, ref: people/moto-g3, as: MOTOG3 }
conflicts:
  - field: duration
    values:
      - { value: "3:19", sources: [ sources/up-front-works-epce-5373 ] }
      - { value: "3:21", sources: [ sources/musicbrainz-release-epce-5373 ] }
    adopted: "3:19"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5373, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5373, supports: [ duration ] }
updated: 2026-12-10
---
