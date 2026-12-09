---
id: recordings/enryo-wa-nashi-yo
type: recording
name: { ja: 遠慮はなしよ！, kana: null, romaji: Enryo wa Nashi yo!, en: null }
external_ids: { musicbrainz: 99fc6590-af61-42d3-bdc3-8648eada1ab6 }
work: works/enryo-wa-nashi-yo
version: original
version_label: null
duration: "3:50"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:50", sources: [ sources/up-front-works-epce-5194 ] }
      - { value: "3:55", sources: [ sources/musicbrainz-release-epce-5194 ] }
    adopted: "3:50"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5194, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5194, supports: [ duration ] }
updated: 2026-12-09
---
