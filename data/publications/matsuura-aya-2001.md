---
id: publications/matsuura-aya-2001
type: publication
name: { ja: "松浦亜弥" }
aliases: ["松浦亜弥写真集"]
external_ids: { ndl: R100000002-I000003048666 }
kind: photobook
isbn: "4847026918"
release_date: "2001-12-17"
publisher: organizations/wani-books
sources:
  - { ref: sources/helloproject-matsuuraaya-20011211, supports: [kind, name, publisher, release_date, body] }
  - { ref: sources/ndl-i000003048666, supports: [kind, isbn, external_ids, aliases, publisher] }
  - { ref: sources/wikipedia-matsuura-aya-111923750, supports: [isbn] }
conflicts:
  - field: release_date
    values:
      - { value: "2001-12-17", sources: [sources/helloproject-matsuuraaya-20011211] }
      - { value: "2001-12-01", sources: [sources/wikipedia-matsuura-aya-111923750] }
      - { value: "2002-01", sources: [sources/ndl-i000003048666] }
    adopted: "2001-12-17"
    reason: 公式サイトの発売日を採る。国立国会図書館の書誌は刊行の年月
updated: 2026-12-12
---

初めての写真集。
