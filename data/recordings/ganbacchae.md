---
id: recordings/ganbacchae
type: recording
name: { ja: がんばっちゃえ！, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: f1f59830-7dbe-45db-b102-c0a7b1cdd33e }
work: works/ganbacchae
version: original
version_label: null
duration: "5:04"
artist_credit:
  text: モーニング娘。＋ハロー！プロジェクト・キッズ＋後藤真希＋ダン
  parts:
    - { ref: groups/morning-musume, as: モーニング娘。, join: ＋ }
    - { ref: groups/hello-project-kids, as: ハロー！プロジェクト・キッズ, join: ＋ }
    - { ref: people/goto-maki, as: 後藤真希, join: ＋ }
    - { as: ダン }
credits:
  - { role: arranger, ref: people/tatoo, as: TATOO }
conflicts:
  - field: duration
    values:
      - { value: "5:04", sources: [ sources/up-front-works-epce-5197 ] }
      - { value: "5:08", sources: [ sources/musicbrainz-release-epce-5197 ] }
    adopted: "5:04"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5197, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5197, supports: [ duration ] }
updated: 2026-12-09
---
