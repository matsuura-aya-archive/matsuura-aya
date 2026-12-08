---
id: recordings/yeah-meccha-holiday
type: recording
name: { ja: Yeah!めっちゃホリディ, kana: null, romaji: Yeah! Meccha Holiday, en: null }
external_ids: { musicbrainz: d779e0da-716e-4425-beb7-349a42751539 }
work: works/yeah-meccha-holiday
version: original
version_label: null
duration: "3:46"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: arranger, ref: people/takahashi-yuichi, as: 高橋諭一 }
  - { role: arranger, ref: people/murayama-tatsuya, as: 村山達哉, note: ストリングスアレンジ }
conflicts:
  - field: duration
    values:
      - { value: "3:46", sources: [ sources/up-front-works-epce-5158 ] }
      - { value: "3:50", sources: [ sources/musicbrainz-release-epce-5158 ] }
    adopted: "3:46"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/yeah-%E3%82%81%E3%81%A3%E3%81%A1%E3%82%83%E3%83%9B%E3%83%AA%E3%83%87%E3%82%A3/187181271?i=187181273", youtube: "https://www.youtube.com/watch?v=BxEf3vGTeWQ" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5158, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5158, supports: [ duration ] }
  - { ref: sources/youtube-channel-upfrontchannel, supports: [streaming.youtube] }
updated: 2026-12-07
---
