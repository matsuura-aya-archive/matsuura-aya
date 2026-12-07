---
id: recordings/suna-wo-kamu-yo-ni-namida-click-you-link-me
type: recording
name: { ja: 砂を噛むように…NAMIDA, kana: null, romaji: null, en: null }
external_ids: { musicbrainz: 87d08582-f98c-47b8-a432-7d23b99d08bb }
work: works/suna-wo-kamu-yo-ni-namida
version: other
version_label: null
duration: "4:29"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/saito-yuya, as: 斎藤悠弥 }
  - { role: arranger, ref: people/takegami-yoshinari, as: 竹上良成, note: ホーンアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:29", sources: [ sources/up-front-works-epce-5732 ] }
      - { value: "4:36", sources: [ sources/musicbrainz-release-epce-5732 ] }
    adopted: "4:29"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%A0%82%E3%82%92%E5%99%9B%E3%82%80%E3%82%88%E3%81%86%E3%81%AB-namida/403423701?i=403423704" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5732, supports: [ name, work, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5732, supports: [ version, duration ] }
updated: 2026-12-06
---
