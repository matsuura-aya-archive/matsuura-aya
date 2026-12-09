---
id: recordings/narihajimeta-koi-no-bell
type: recording
name: { ja: 鳴り始めた恋のBELL, kana: null, romaji: Narihajimeta Koi no Bell, en: null }
external_ids: { musicbrainz: 065a3f8b-0ea1-43a2-ad70-29f2b197b71f }
work: works/narihajimeta-koi-no-bell
version: original
version_label: null
duration: "4:30"
artist_credit:
  text: 音楽ガッタス
  parts:
    - { ref: groups/ongaku-gatas, as: 音楽ガッタス }
credits:
  - { role: arranger, ref: people/matsui-hiroshi, as: 松井寛 }
conflicts:
  - field: duration
    values:
      - { value: "4:30", sources: [ sources/up-front-works-epce-5492 ] }
      - { value: "4:33", sources: [ sources/musicbrainz-release-epce-5492 ] }
    adopted: "4:30"
    reason: 公式（信頼度 A）の表記を採る
sources:
  - { ref: sources/up-front-works-epce-5492, supports: [ name, work, version, duration, artist_credit, credits ] }
  - { ref: sources/musicbrainz-release-epce-5492, supports: [ duration ] }
updated: 2026-12-09
---
