---
id: recordings/machiawase
type: recording
name: { ja: 待ち合わせ }
external_ids: { musicbrainz: d0d17ed4-d651-4aae-b705-d94d7ec23dfb }
work: works/machiawase
version: original
version_label: null
duration: "4:40"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits: 
  - { role: arranger, ref: people/akira, as: AKIRA }
streaming: { apple_music: "https://music.apple.com/jp/album/%E5%BE%85%E3%81%A1%E5%90%88%E3%82%8F%E3%81%9B/187154356?i=187154629" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5096, supports: [name, work, duration, artist_credit, credits] }
  - { ref: sources/musicbrainz-recording-machiawase, supports: [name, work, version, artist_credit, credits] }
conflicts:
  - field: duration
    values:
      - { value: "4:40", sources: [sources/up-front-works-epce-5096] }
      - { value: "4:43", sources: [sources/musicbrainz-recording-machiawase] }
    adopted: "4:40"
    reason: 公式（信頼度 A）の表記を採る
updated: 2026-12-06
---
