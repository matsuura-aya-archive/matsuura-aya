---
id: recordings/ki-ga-tsukeba-anata-instrumental
type: recording
name: { ja: 気がつけば あなた(Instrumental), kana: null, romaji: Ki ga Tsukeba Anata (Instrumental), en: null }
external_ids: { musicbrainz: 6ded1dd5-d7ce-4476-b062-2056bc7dda82 }
work: works/ki-ga-tsukeba-anata
version: instrumental
version_label: Instrumental
duration: "4:31"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-hideyuki-daichi, as: 鈴木Daichi秀行 }
  - { role: arranger, ref: people/nagoshi-yukio, as: 名越由貴夫 }
conflicts:
  - field: duration
    values:
      - { value: "4:31", sources: [ sources/up-front-works-epce-5376 ] }
      - { value: "4:29", sources: [ sources/musicbrainz-release-epce-5376 ] }
    adopted: "4:31"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%B0%97%E3%81%8C%E3%81%A4%E3%81%91%E3%81%B0-%E3%81%82%E3%81%AA%E3%81%9F-instrumental/80270122?i=80269971" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5376, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5376, supports: [ duration ] }
updated: 2026-12-06
---
