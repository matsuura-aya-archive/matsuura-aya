---
id: recordings/bokura-no-nohara-wa-yakenohara
type: recording
name: { ja: 僕らの野原は焼け野原, kana: ぼくらののはらはやけのはら, romaji: Bokura no Nohara wa Yakenohara, en: null }
external_ids: { musicbrainz: c72d2c4d-9542-41f5-a5d2-4e8f0386d266 }
work: works/bokura-no-nohara-wa-yakenohara
version: original
version_label: null
duration: "1:16"
artist_credit:
  text: 松浦亜弥・加藤紀子
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "・" }
    - { as: 加藤紀子 }
credits:
  - { role: arranger, ref: people/yonemitsu-ryo, as: 米光亮 }
conflicts:
  - field: duration
    values:
      - { value: "1:16", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:19", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:16"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
