---
id: recordings/ki-ga-tsukeba-anata
type: recording
name: { ja: 気がつけば あなた, kana: きがつけばあなた, romaji: Ki ga Tsukeba Anata, en: null }
external_ids: { musicbrainz: d7d9a861-8012-4ea5-8169-786cfd95b571 }
work: works/ki-ga-tsukeba-anata
version: original
version_label: null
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
      - { value: "4:33", sources: [ sources/musicbrainz-release-epce-5376 ] }
    adopted: "4:31"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E6%B0%97%E3%81%8C%E3%81%A4%E3%81%91%E3%81%B0-%E3%81%82%E3%81%AA%E3%81%9F/80270122?i=80269691", youtube: "https://www.youtube.com/watch?v=iM5MUvyQJGg" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5376, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5376, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
