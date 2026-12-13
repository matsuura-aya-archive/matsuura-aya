---
id: productions/hello-kids
type: production
name: { ja: "ハローキッズ" }
kind: tv-program
organizations: [organizations/tv-tokyo]
regular: true
schedule:
  - { as_of: 2003-04-15, days: [mon, tue, wed, thu, fri], time: "17:55-18:00" }
matsuura_role: "レギュラー出演"
video: [release-groups/hkbn-50065]
sources:
  - { ref: sources/helloproject-matsuuraaya-news-20030415, supports: [name, kind, organizations, regular, schedule, matsuura_role] }
  - { ref: sources/oricon-prod-637516, supports: [video] }
updated: 2026-12-13
---
