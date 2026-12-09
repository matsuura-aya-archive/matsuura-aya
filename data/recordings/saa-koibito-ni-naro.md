---
id: recordings/saa-koibito-ni-naro
type: recording
name: { ja: さぁ！ 恋人になろう, kana: null, romaji: Saa! Koibito ni Naro, en: null }
external_ids: { musicbrainz: a41107df-ee0c-4fb3-a7f8-fcf667feb8e4 }
work: works/saa-koibito-ni-naro
version: original
version_label: null
duration: "4:28"
artist_credit:
  text: メロン記念日
  parts:
    - { ref: groups/melon-kinenbi, as: メロン記念日 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:28", sources: [ sources/up-front-works-epce-5142 ] }
      - { value: "4:32", sources: [ sources/musicbrainz-release-epce-5142 ] }
    adopted: "4:28"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5142, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5142, supports: [ duration ] }
updated: 2026-12-08
---
