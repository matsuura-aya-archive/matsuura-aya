---
id: productions/m-no-mokushiroku
type: production
name: { ja: Mの黙示録 }
kind: tv-program
period: { from: 2001-10-07, to: 2003-09-30 }
regular: true
schedule:
  - { as_of: 2001-10-07, days: [sun], time: "24:30-25:00" }
matsuura_role: 司会（中澤裕子と）。2001 年 10 月 7 日の放送から
conflicts:
  - field: period.from
    values:
      - { value: 2001-10-07, sources: [sources/helloproject-matsuuraaya-20011008] }
      - { value: 2001-10-03, sources: [sources/wikipedia-matsuura-aya-111923750] }
    adopted: 2001-10-07
    reason: 公式の告知は日曜 24:30〜25:00 の枠で「2001 年 10 月 7 日の放送から」と書く（A）。Wikipedia は 2001-10-03 から
sources:
  - { ref: sources/helloproject-matsuuraaya-20011008, supports: [name, kind, period, regular, schedule, matsuura_role] }
  - { ref: sources/wikipedia-matsuura-aya-111923750, supports: [period, conflicts] }
updated: 2026-12-13
---
