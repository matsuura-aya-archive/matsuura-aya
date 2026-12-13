---
id: productions/hawaii-ni-koishite
type: production
name: { ja: "ハワイに恋して" }
kind: tv-program
organizations: [organizations/bs12-twellv]
schedule:
  - { as_of: 2013-10-19, days: [sat] }
matsuura_role: "シーズンゲスト"
conflicts:
  - field: matsuura_role
    values:
      - { value: "シーズンゲスト", sources: [sources/up-fc-ayaway-news-4960, sources/hawakoi-broadcast60] }
      - { value: "ナレーション", sources: [sources/wikipedia-matsuura-aya-111923750] }
    adopted: "シーズンゲスト"
    reason: ファンクラブの告知と番組の公式サイトは、2013 年 10〜11 月のシーズンゲストと書く。Wikipedia は「ナレーション」の節に挙げる
sources:
  - { ref: sources/up-fc-ayaway-news-4960, supports: [name, kind, organizations, schedule, matsuura_role, body] }
  - { ref: sources/hawakoi-broadcast60, supports: [name, schedule, matsuura_role, body] }
  - { ref: sources/hawakoi-broadcast63, supports: [body] }
  - { ref: sources/wikipedia-matsuura-aya-111923750, supports: [conflicts] }
updated: 2026-12-13
---

ハワイを紹介する番組。松浦亜弥は 2013 年 10〜11 月放送のシーズンゲストで、2013 年 10 月 19 日の #60 から 11 月 16 日の #62 までの 3 回に出る。放送は土曜 21:00 から。
