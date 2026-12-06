---
id: recordings/happiness
type: recording
name: { ja: ハピネス, kana: はぴねす, romaji: Happiness, en: null }
external_ids: { musicbrainz: cbb078f3-612b-409f-afc8-1dc37abbf8de }
work: works/happiness
version: original
version_label: null
duration: "4:49"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/asai-yasuo, as: 朝井泰生 }
conflicts:
  - field: duration
    values:
      - { value: "4:49", sources: [ sources/up-front-works-epce-5385 ] }
      - { value: "4:50", sources: [ sources/musicbrainz-release-epce-5385 ] }
    adopted: "4:49"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%8F%E3%83%94%E3%83%8D%E3%82%B9/193178767?i=193178906" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5385, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5385, supports: [ duration ] }
updated: 2026-12-06
---
