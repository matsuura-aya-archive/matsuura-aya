---
id: publications/ayaya-ni-naritai
type: publication
name: { ja: "あややになりたい" }
aliases: ["あややになりたい!"]
external_ids: { ndl: R100000002-I000004196222 }
kind: book
isbn: "4847014693"
release_date: "2003-07-25"
publisher: organizations/wani-books
sources:
  - { ref: sources/helloproject-matsuuraaya-news-20030810, supports: [kind, name, publisher, release_date, body] }
  - { ref: sources/ndl-i000004196222, supports: [kind, isbn, external_ids, name, publisher, body] }
  - { ref: sources/wikipedia-matsuura-aya-111923750, supports: [aliases, isbn] }
conflicts:
  - field: release_date
    values:
      - { value: "2003-07-25", sources: [sources/helloproject-matsuuraaya-news-20030810] }
      - { value: "2003-07-26", sources: [sources/wikipedia-matsuura-aya-111923750] }
      - { value: "2003-08", sources: [sources/ndl-i000004196222] }
    adopted: "2003-07-25"
    reason: 公式サイトの発売日を採る。国立国会図書館の書誌は刊行の年月
updated: 2026-12-12
---

公式サイトの紹介は「松浦亜弥パーフェクトスタイルフォトブック」。109 ページ。
