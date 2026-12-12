// llms.txt（#174。llmstxt.org の形。docs/research/web/05-urls-seo-machine.md §5.2）。
// 作る手間が小さいので置くが、検索や AI での見え方がよくなることは期待しない。実体ごとのリンクは並べない
import type { APIRoute } from "astro";
import { all, str, sung, sungGroup, type D } from "../lib/data.ts";
import { TYPE_LABEL } from "../lib/entity.ts";
import { REPO, SITE } from "../lib/html.ts";
import { apiTypes } from "../lib/machine.ts";
import { absUrl, urlDir } from "../lib/urls.ts";

// 一覧に出す件数（楽曲と作品は松浦が歌うものだけ。D-077、D-092）
const listed = (type: string) =>
  type === "work" ? all("work").filter((e) => sung.has(str(e.data.id))).length : type === "release-group" ? all(type).filter((e) => sungGroup(e.data as D)).length : all(type).length;

export const GET: APIRoute = () => {
  const lists = apiTypes()
    .map(([type]) => `- [${TYPE_LABEL[type] ?? type}の一覧](${absUrl(`${urlDir(type)}/`)}): ${listed(type)} 件`)
    .join("\n");
  const json = apiTypes()
    .map(([type, dir]) => `- [${TYPE_LABEL[type] ?? type}（JSON）](${absUrl(`api/v1/${dir}/index.json`)})`)
    .join("\n");
  const body = `# ${SITE}

> 歌手・松浦亜弥の作品、ライブ、出演などを、出典付きで記録しているファンの非公式のアーカイブ。本人・所属事務所とは関係ない。すべての項目に出典があり、項目ごとに確認状態（確認済み・未確認・食い違いあり）を持つ。

- 言語: 日本語
- データのライセンス: CC0 1.0（${"https://creativecommons.org/publicdomain/zero/1.0/"}）。文章は CC BY 4.0。引用した発言は発言者の著作物で、CC0 の対象外。国立国会図書館サーチの API で取得した国立国会図書館の書誌データに由来する項目（記録の licensed に示す）は CC BY 4.0
- 画像・音声・映像・歌詞は収録していない
- 調べものと更新は AI（Claude）が行い、運営者が確かめている
- 誤りの報告: ${REPO}/issues

## 主なページ

- [トップ](${absUrl("")})
- [ディスコグラフィ](${absUrl("discography/")}): シングル・アルバム・映像作品
- [楽曲](${absUrl("songs/")}): 松浦亜弥が歌った楽曲と、歌唱の記録
- [ライブ](${absUrl("performances/")}): 公演・出演と曲順
- [年表](${absUrl("history/")})
- [出典](${absUrl("sources/")})
- [網羅の状況](${absUrl("coverage/")})
- [このサイトについて](${absUrl("about/")}): 方針、印の意味、利用条件

## 一覧

${lists}

## 機械向けのデータ

- [入口（JSON）](${absUrl("api/v1/index.json")}): 種類の一覧と URL の形
- 実体ごとの JSON: ${absUrl("api/v1/{id}.json")}（例: ${absUrl("api/v1/works/addicted.json")}）
- 実体ごとの Markdown: ${absUrl("api/v1/{id}.md")}（例: ${absUrl("api/v1/works/addicted.md")}）
${json}

## Optional

- [リポジトリ（正本の Markdown と YAML）](${REPO})
- [サイトマップ](${absUrl("sitemap-index.xml")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
