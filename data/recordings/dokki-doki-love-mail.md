---
id: recordings/dokki-doki-love-mail
type: recording
name: { ja: ドッキドキ！LOVEメール }
external_ids: { musicbrainz: cde05bab-a36c-4384-bc61-3ece1fbfb453 }
work: works/dokki-doki-love-mail
version: original
version_label: null
duration: "4:27"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits: 
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%83%89%E3%83%83%E3%82%AD%E3%83%89%E3%82%AD-love%E3%83%A1%E3%83%BC%E3%83%AB/187154356?i=187154371", youtube: "https://www.youtube.com/watch?v=z-ApZFvjVbE" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5096, supports: [name, work, duration, artist_credit, credits] }
  - { ref: sources/musicbrainz-recording-dokki-doki-love-mail, supports: [name, work, version, artist_credit, credits] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
conflicts:
  - field: duration
    values:
      - { value: "4:27", sources: [sources/up-front-works-epce-5096] }
      - { value: "4:29", sources: [sources/musicbrainz-recording-dokki-doki-love-mail] }
    adopted: "4:27"
    reason: 公式（信頼度 A）の表記を採る
updated: 2026-12-07
---
