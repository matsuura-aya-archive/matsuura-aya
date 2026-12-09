---
id: recordings/koibito-wa-kokoro-no-oendan
type: recording
name: { ja: 恋人は心の応援団, kana: null, romaji: Koibito wa Kokoro no Oendan, en: null }
external_ids: { musicbrainz: 01fc750b-1512-4b99-ae34-cf5313ba564b }
work: works/koibito-wa-kokoro-no-oendan
version: original
version_label: null
duration: "4:12"
artist_credit:
  text: カントリー娘。に石川梨華(モーニング娘。)
  parts:
    - { ref: groups/country-musume, as: カントリー娘。, join: に }
    - { ref: people/ishikawa-rika, as: 石川梨華(モーニング娘。) }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
conflicts:
  - field: duration
    values:
      - { value: "4:12", sources: [ sources/up-front-works-epce-5129 ] }
      - { value: "4:16", sources: [ sources/musicbrainz-release-epce-5129 ] }
    adopted: "4:12"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5129, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5129, supports: [ duration ] }
updated: 2026-12-09
---
