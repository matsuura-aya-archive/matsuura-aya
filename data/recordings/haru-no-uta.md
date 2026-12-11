---
id: recordings/haru-no-uta
type: recording
name: { ja: 春の歌, kana: null, romaji: Haru no Uta, en: null }
external_ids: { musicbrainz: 41adad9b-afd2-49f4-b0d8-6e91108c12d3 }
work: works/haru-no-uta
version: original
version_label: null
duration: "4:13"
artist_credit:
  text: モーニング娘。
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。 }
credits:
  - { role: arranger, ref: people/makaino-koji, as: 馬飼野康二 }
conflicts:
  - field: duration
    values:
      - { value: "4:13", sources: [ sources/up-front-works-epce-5341 ] }
      - { value: "4:17", sources: [ sources/musicbrainz-release-epce-5341 ] }
    adopted: "4:13"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5341, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5341, supports: [ duration ] }
updated: 2026-12-11
---
