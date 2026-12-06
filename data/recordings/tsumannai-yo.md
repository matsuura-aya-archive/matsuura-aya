---
id: recordings/tsumannai-yo
type: recording
name: { ja: つまんないよ…, kana: つまんないよ, romaji: Tsumannai yo..., en: null }
external_ids: { musicbrainz: f10288a0-3495-4bf6-9a40-089fb1a613d3 }
work: works/tsumannai-yo
version: original
version_label: null
duration: "4:34"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, as: ReijiMatsumoto }
conflicts:
  - field: duration
    values:
      - { value: "4:34", sources: [ sources/up-front-works-epce-5158 ] }
      - { value: "4:39", sources: [ sources/musicbrainz-release-epce-5158 ] }
    adopted: "4:34"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%A4%E3%81%BE%E3%82%93%E3%81%AA%E3%81%84%E3%82%88/187181271?i=187181511" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5158, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5158, supports: [ duration ] }
updated: 2026-12-06
---
