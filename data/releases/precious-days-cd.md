---
id: releases/precious-days-cd
type: release
name: { ja: Precious Days, kana: null, romaji: Precious Days, en: null }
release_group: release-groups/precious-days
edition: null
format: cd
catalog_number: WPCL-13607
jan: "4943674395675"
release_date: 2024-10-23
conflicts:
  - field: release_date
    values:
      - { value: 2024-10-16, sources: [sources/natalie-music-581770] }
      - { value: 2024-10-23, sources: [sources/discogs-release-32178135] }
    adopted: 2024-10-23
    reason: 2024-07 の発表記事の本文は 10 月 16 日とするが、同じ記事の関連商品の欄と Discogs はどちらも 10 月 23 日発売とする
tracks:
  - { no: 1, title: "Brighten up your day!" }
  - { no: 2, title: "小さな願い（2024 New Remix）" }
  - { no: 3, title: "ベイビー・マイン（日本語Ver）" }
  - { no: 4, title: "君の居場所（Have a Good Time Here）" }
  - { no: 5, title: "Smiling Days（2024 New Remix）" }
  - { no: 6, title: "Watching Over You（Duet with 杏里）" }
  - { no: 7, title: "遠いまぼろし" }
  - { no: 8, recording: recordings/subject-sayonara-takeuchi-mariya }
  - { no: 9, title: "夢の果てまで" }
  - { no: 10, title: "TOKYO WOMAN" }
  - { no: 11, title: "旅のつづき（2024 New Remix）" }
  - { no: 12, title: "Coffee & Chocolate" }
  - { no: 13, title: "Days of Love" }
  - { no: 14, title: "歌を贈ろう" }
  - { no: 15, title: "今を生きよう（Seize the Day）（2024 New Remix）" }
  - { no: 16, title: "All I Have To Do Is Dream（Duet with 山下達郎）" }
  - { no: 17, title: "今日の想い（2024 New Remix）" }
  - { no: 18, title: "May Each Day" }
sources:
  - { ref: sources/natalie-music-581770, supports: [name, release_group, format, release_date, tracks] }
  - { ref: sources/discogs-release-32178135, supports: [catalog_number, jan, release_date] }
updated: 2026-12-06
---
