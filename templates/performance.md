---
id: {{id}}
type: performance
name: null
# スラッグは YYYY-MM-DD-<会場>-<回>（docs/PLAN.md §5.2）
kind: concert           # concert | tv | radio | event | festival | fanclub | stage
tour: null
date: YYYY-MM-DD
slot: null              # 昼公演、夜公演、1回目 など
venue: null             # venues/…
appearance: null        # TV・ラジオで歌った回の appearances/…
production: null        # 舞台の productions/…
performers: []
setlist: []            # [{ order: 1, section: main, work: works/…, performers: [people/…], partial: false }]
attendance_reported: null
duration_minutes: null
video: []              # この公演を収めた releases/…（章との対応は release の chapters）
# 出典を 1 件以上書く。supports には支える項目のパスを書く（docs/STYLE.md）
sources: []
conflicts: []
updated: {{today}}
---

## MC と演出

（要旨を書く。出典の supports に body を入れる）
