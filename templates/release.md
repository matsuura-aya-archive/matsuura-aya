---
id: {{id}}
type: release
name: { ja: {{name}}, kana: null, romaji: null, en: null }
aliases: []
external_ids: { wikidata: null, musicbrainz: null, discogs: null, ndl: null }
release_group: release-groups/
edition: null           # 通常盤、初回限定盤 など
format: cd              # cd | cd+dvd | cd+blu-ray | dvd | blu-ray | vhs | cassette | vinyl | digital | other
catalog_number: null
jan: null
release_date: null
price: null             # { yen: 1050, tax: included|excluded|unknown }
label: null             # organizations/…
bonus: []
# 曲は work（登録済みの楽曲）か title（曲名だけ。docs/PLAN.md §5.3）
tracks: []             # [{ no: 1, work: works/…, recording: recordings/… }]
# 映像作品の章。公演の曲は performance に performances/…#<曲順の order> を書く
chapters: []           # [{ no: 1, title: null, performance: performances/…#1 }]
streaming: { spotify: null, apple_music: null, youtube_music: null, youtube: null }
# 出典を 1 件以上書く。supports には支える項目のパスを書く（docs/STYLE.md）
sources: []
conflicts: []
updated: {{today}}
---

