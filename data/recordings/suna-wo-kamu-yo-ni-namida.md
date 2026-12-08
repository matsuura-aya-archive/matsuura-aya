---
id: recordings/suna-wo-kamu-yo-ni-namida
type: recording
name: { ja: 砂を噛むように…NAMIDA, kana: null, romaji: Suna wo Kamu Yo ni... Namida, en: null }
external_ids: { musicbrainz: 256b9898-82a4-4b45-81c6-34cf74764dcf }
work: works/suna-wo-kamu-yo-ni-namida
version: original
version_label: null
duration: "4:11"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: "たいせー&小西貴雄" }
  - { role: arranger, ref: people/hattori-takayuki, as: 服部隆之, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "4:11", sources: [ sources/up-front-works-epce-5385 ] }
      - { value: "4:12", sources: [ sources/musicbrainz-release-epce-5385 ] }
    adopted: "4:11"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E7%A0%82%E3%82%92%E5%99%9B%E3%82%80%E3%82%88%E3%81%86%E3%81%AB-namida/193178767?i=193178818", youtube: "https://www.youtube.com/watch?v=lxLrWa7927o" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5385, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5385, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
