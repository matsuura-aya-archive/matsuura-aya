---
id: recordings/do-it-now
type: recording
name: { ja: Do it! Now, kana: null, romaji: Do It! NOW, en: null }
external_ids: { musicbrainz: 41b1bcf7-a256-4a85-84c0-60dad62162c0 }
work: works/do-it-now
version: original
version_label: null
duration: "4:24"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
conflicts:
  - field: duration
    values:
      - { value: "4:24", sources: [ sources/up-front-works-epce-5168 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-epce-5168 ] }
    adopted: "4:24"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5168, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5168, supports: [ duration ] }
updated: 2026-12-10
---
