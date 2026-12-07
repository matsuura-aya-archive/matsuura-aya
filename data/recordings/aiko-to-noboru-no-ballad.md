---
id: recordings/aiko-to-noboru-no-ballad
type: recording
name: { ja: 愛子とのぼるのバラード, kana: あいことのぼるのばらーど, romaji: Aiko to noboru no Ballad, en: null }
external_ids: { musicbrainz: d9a1de81-be67-4b09-8457-e09e577f7e70 }
work: works/aiko-to-noboru-no-ballad
version: original
version_label: null
duration: "1:04"
artist_credit:
  text: 松浦亜弥・柴田あゆみ
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥, join: "・" }
    - { ref: people/shibata-ayumi, as: 柴田あゆみ }
credits:
  - { role: arranger, ref: people/yonemitsu-ryo, as: 米光亮 }
conflicts:
  - field: duration
    values:
      - { value: "1:04", sources: [ sources/up-front-works-epce-5202 ] }
      - { value: "1:06", sources: [ sources/musicbrainz-release-epce-5202 ] }
    adopted: "1:04"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5202, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5202, supports: [ duration ] }
updated: 2026-12-05
---
