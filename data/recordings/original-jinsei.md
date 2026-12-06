---
id: recordings/original-jinsei
type: recording
name: { ja: オリジナル人生, kana: おりじなるじんせい, romaji: Original Jinsei, en: null }
external_ids: { musicbrainz: 3ca69bf1-2f34-4b26-be68-f4af6301bdae }
work: works/original-jinsei
version: original
version_label: null
duration: "3:28"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/suzuki-shunsuke, as: 鈴木俊介 }
conflicts:
  - field: duration
    values:
      - { value: "3:28", sources: [ sources/up-front-works-epce-5259 ] }
      - { value: "3:29", sources: [ sources/musicbrainz-release-epce-5259 ] }
    adopted: "3:28"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%82%AA%E3%83%AA%E3%82%B8%E3%83%8A%E3%83%AB%E4%BA%BA%E7%94%9F/195403942?i=195408437" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5259, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5259, supports: [ duration ] }
updated: 2026-12-06
---
