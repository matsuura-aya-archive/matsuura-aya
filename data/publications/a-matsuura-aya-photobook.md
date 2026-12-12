---
id: publications/a-matsuura-aya-photobook
type: publication
name: { ja: "a" }
aliases: ["a : 松浦亜弥写真集"]
external_ids: { ndl: R100000002-I000007683484 }
kind: photobook
isbn: "484702849X"
release_date: "2005-04"
publisher: organizations/wani-books
photographer: "新津保建秀"
sources:
  - { ref: sources/ndl-i000007683484, supports: [kind, isbn, external_ids, name, aliases, publisher, photographer, release_date] }
  - { ref: sources/wikipedia-matsuura-aya-111923750, supports: [name, photographer, isbn] }
conflicts:
  - field: release_date
    values:
      - { value: "2005-03-21", sources: [sources/wikipedia-matsuura-aya-111923750] }
      - { value: "2005-04", sources: [sources/ndl-i000007683484] }
    adopted: "2005-04"
    reason: 信頼度の高い国立国会図書館の書誌（B）を採る。ただし書誌は刊行の年月で、書店での発売日はそれより早い可能性がある
updated: 2026-12-12
---
