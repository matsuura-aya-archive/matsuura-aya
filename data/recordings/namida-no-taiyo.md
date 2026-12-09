---
id: recordings/namida-no-taiyo
type: recording
name: { ja: 涙の太陽, kana: null, romaji: Namida no Taiyo, en: null }
external_ids: { musicbrainz: 49901bcf-3f26-44c0-8cce-472690de1d03 }
work: works/namida-no-taiyo
version: original
version_label: null
duration: "2:41"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "2:41", sources: [ sources/up-front-works-epce-5282 ] }
      - { value: "2:44", sources: [ sources/musicbrainz-release-epce-5282 ] }
    adopted: "2:41"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5282, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5282, supports: [ duration ] }
updated: 2026-12-09
---
