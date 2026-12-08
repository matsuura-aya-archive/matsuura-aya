---
id: recordings/kizuna
type: recording
name: { ja: きずな, kana: きずな, romaji: Kizuna, en: null }
external_ids: { musicbrainz: 31249171-174a-4814-867a-2ec7483624b0 }
work: works/kizuna
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/araki-keiroku, as: 荒木啓六 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-epce-5558 ] }
      - { value: "4:36", sources: [ sources/musicbrainz-release-epce-5558 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/%E3%81%8D%E3%81%9A%E3%81%AA/280245760?i=280245764", youtube: "https://www.youtube.com/watch?v=_hSLSRvawFI" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5558, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5558, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
