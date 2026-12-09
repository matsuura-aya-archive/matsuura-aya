---
id: recordings/egao-yes-nude
type: recording
name: { ja: 笑顔YESヌード, kana: null, romaji: Egao YES Nude, en: null }
external_ids: { musicbrainz: 4d5d74bb-7786-4d21-9b45-e857a8efe0e3 }
work: works/egao-yes-nude
version: original
version_label: null
duration: "4:06"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/matsui-hiroshi, as: 松井 寛 }
conflicts:
  - field: duration
    values:
      - { value: "4:06", sources: [ sources/up-front-works-epce-5450 ] }
      - { value: "4:09", sources: [ sources/musicbrainz-release-epce-5450 ] }
    adopted: "4:06"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5450, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5450, supports: [ duration ] }
updated: 2026-12-09
---
