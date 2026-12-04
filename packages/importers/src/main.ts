#!/usr/bin/env node
// 外部の一覧からの取り込み（docs/PLAN.md §10.1 の import-musicbrainz の下ごしらえ）
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadDataset } from "@aya/schema";
import { MATSUURA_MBID, artistReleaseGroups, releaseGroupReleases } from "./musicbrainz.ts";
import { upfrontReleases } from "./upfront.ts";
import { mergeUniverse, renderUniverse, type Registered } from "./universe.ts";
import { MATSUURA_QID, performerWorks } from "./wikidata.ts";

const USAGE = `使い方: pnpm aya-import <コマンド> [--refresh]

  universe-music   公式・MusicBrainz・Wikidata から松浦の作品の全件の一覧を作り、docs/universe/music.md に書く

  --refresh        キャッシュ（~/.cache/aya-importers、AYA_IMPORT_CACHE）を使わずに取り直す`;

const root = join(import.meta.dirname, "../../..");

function today(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

async function universeMusic(refresh: boolean): Promise<number> {
  const mb = await artistReleaseGroups(MATSUURA_MBID, { refresh });
  const mbReleases = [];
  for (const rg of mb) mbReleases.push(...(await releaseGroupReleases(rg.mbid, { refresh })));
  const wd = await performerWorks(MATSUURA_QID, { refresh });
  const official = await upfrontReleases("松浦亜弥", 2000, 2100, { refresh });
  const { entities } = loadDataset(root);
  const registered: Registered[] = entities
    .filter((e) => e.data.type === "release-group")
    .map((e) => {
      const ext = (e.data.external_ids ?? {}) as { musicbrainz?: string | null; wikidata?: string | null };
      return { id: String(e.data.id), musicbrainz: ext.musicbrainz, wikidata: ext.wikidata };
    });
  const rows = mergeUniverse(mb, wd, registered, { releases: official, mbReleases });
  const dir = join(root, "docs/universe");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "music.md"), renderUniverse(rows, today()));
  console.log(`docs/universe/music.md: ${rows.length} 件（公式 ${official.length}、MusicBrainz ${mb.length}（盤 ${mbReleases.length}）、Wikidata ${wd.length}）`);
  return 0;
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: { refresh: { type: "boolean" }, help: { type: "boolean" } } });
const [cmd] = positionals;
if (values.help || !cmd) {
  console.log(USAGE);
  process.exit(cmd ? 0 : 2);
}
switch (cmd) {
  case "universe-music":
    process.exit(await universeMusic(values.refresh ?? false));
  default:
    console.error(`未知のコマンド: ${cmd}\n\n${USAGE}`);
    process.exit(2);
}
