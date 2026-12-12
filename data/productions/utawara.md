---
id: productions/utawara
type: production
name: { ja: "ウタワラ" }
kind: tv-program
organizations: [organizations/nippon-tv]
period: { from: 2006-04-16, to: 2007-01-28 }
regular: true
schedule:
  - { as_of: 2006-04-16, days: [sun], time: "19:58-20:54" }
matsuura_role: "司会"
conflicts:
  - field: period
    values:
      - { value: "2006-04-16 から 2007-01-28", sources: [sources/oricon-prof-266867-tv] }
      - { value: "2005-10-16 から 2007-01-28", sources: [sources/wikipedia-matsuura-aya-111923750] }
    adopted: "2006-04-16 から 2007-01-28"
    reason: ORICON の TV 出演情報は、2005-10-16 から 2006-03-12 までの同じ放送枠を、別の題名「歌笑Hotヒット10」で載せている
sources:
  - { ref: sources/oricon-prof-266867-tv, supports: [name, kind, organizations, period, regular, schedule, body] }
  - { ref: sources/ntv-utawara-diary-200606, supports: [name, matsuura_role] }
updated: 2026-12-12
---

2006 年 3 月までの同じ放送枠には「歌笑Hotヒット10」が載る。
