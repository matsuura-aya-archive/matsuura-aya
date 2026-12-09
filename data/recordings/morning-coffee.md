---
id: recordings/morning-coffee
type: recording
name: { ja: モーニングコーヒー, kana: null, romaji: Morning Coffee, en: null }
external_ids: { musicbrainz: 804d555f-5abe-4065-a03e-62ac9ed6d079 }
work: works/morning-coffee
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/sakurai-tetsutaro, as: 桜井鉄太郎 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-epce-5002 ] }
      - { value: "4:32", sources: [ sources/musicbrainz-release-epce-5002 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5002, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5002, supports: [ duration ] }
updated: 2026-12-09
---
