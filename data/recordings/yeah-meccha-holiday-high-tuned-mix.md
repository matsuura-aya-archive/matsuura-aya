---
id: recordings/yeah-meccha-holiday-high-tuned-mix
type: recording
name: { ja: Yeah!めっちゃホリディ(HIGH TUNED mix), kana: null, romaji: Yeah! Meccha Holiday (HIGH TUNED mix), en: null }
external_ids: { musicbrainz: 2843b0dc-9f91-4c20-8c12-128c38d2e23b }
work: works/yeah-meccha-holiday
version: remix
version_label: HIGH TUNED mix
duration: "4:08"
artist_credit:
  text: 松浦亜弥
  parts:
    - { ref: people/matsuura-aya, as: 松浦亜弥 }
credits:
  - { role: other, ref: people/hirata-shoichiro, as: 平田祥一郎, note: Remix }
conflicts:
  - field: duration
    values:
      - { value: "4:08", sources: [ sources/up-front-works-epce-5259 ] }
      - { value: "4:09", sources: [ sources/musicbrainz-release-epce-5259 ] }
    adopted: "4:08"
    reason: 公式（信頼度 A）の表記を採る
streaming: { apple_music: "https://music.apple.com/jp/album/yeah-%E3%82%81%E3%81%A3%E3%81%A1%E3%82%83%E3%83%9B%E3%83%AA%E3%83%87%E3%82%A3-high-tuned-mix/195403942?i=195413522" }
sources:
  - { ref: sources/itunes-lookup-80269133, supports: [streaming] }
  - { ref: sources/up-front-works-epce-5259, supports: [ name, work, version, version_label, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5259, supports: [ duration ] }
updated: 2026-12-06
---
