---
id: productions/ayaya-news
type: production
name: { ja: "あややNEWS" }
kind: tv-program
organizations: [organizations/nippon-tv]
period: { from: 2007-08-24 }
regular: true
schedule:
  - { as_of: 2007-09-01, days: [sat], note: "日テレニュース24「WEEKLY NEWS24」（23:30〜）の中のコーナー" }
matsuura_role: "ニュースキャスター"
conflicts:
  - field: period
    values:
      - { value: "2007-08-24 から", sources: [sources/ntv-ayayanews-20071226] }
      - { value: "2007-08-25 から", sources: [sources/wikipedia-matsuura-aya-111923750] }
    adopted: "2007-08-24 から"
    reason: 日本テレビの公式ページ（A）を採る
sources:
  - { ref: sources/ntv-ayayanews-20071226, supports: [name, organizations, period, regular, schedule, body] }
  - { ref: sources/natalie-music-3220, supports: [kind, matsuura_role] }
updated: 2026-12-14
---

日テレNEWS24 の番組「WEEKLY NEWS24」の中のコーナー。日本テレビの公式ページは、2007-08-24（金）に「OA スタート」と書き、9 月 1 日から 10 月 27 日まで毎週土曜に「あややニュース」の放送を載せる。音楽ナタリーは、CS 放送「日テレNEWS24」の新コーナー「あややニュース」で松浦が初めてニュースキャスターに挑戦し、難しい問題や松浦自身が気になった出来事をわかりやすく紹介すると報じた。映像は日本テレビのインターネット配信「第2日本テレビ」でも配信された。
