// 種類ごとの frontmatter のスキーマ（docs/PLAN.md §5.5）
// 本文（Markdown）は `body` として扱う。frontmatter には書かない。
import { z } from "zod";
import {
  ArtistCredit,
  Conflict,
  Credit,
  Day,
  EdtfDate,
  ExternalIds,
  Name,
  Period,
  SourceRef,
  Streaming,
  Tier,
  agentRef,
  anyRef,
  nullableText,
  ref,
} from "./common.ts";
import { SLUG_PATTERN, TYPE_DIRS, type EntityType } from "./types.ts";

function idOf(type: EntityType) {
  const dir = TYPE_DIRS[type];
  return z.string().regex(new RegExp(`^${dir}/${SLUG_PATTERN}$`), {
    message: `ID は ${dir}/<スラッグ> の形にする`,
  });
}

/** 出典を持つ実体に共通のフィールド */
function entity<T extends EntityType, S extends z.core.$ZodLooseShape>(
  type: T,
  shape: S,
  options: { named?: boolean } = {},
) {
  return z.strictObject({
    id: idOf(type),
    type: z.literal(type),
    name: options.named === false ? Name.nullish() : Name,
    aliases: z.array(z.string().min(1)).nullish(),
    external_ids: ExternalIds.nullish(),
    ...shape,
    sources: z.array(SourceRef).min(1, { message: "出典を 1 件以上書く" }),
    conflicts: z.array(Conflict).nullish(),
    imported_from: z.enum(["musicbrainz", "wikidata"]).nullish(),
    redirects: z.array(z.string()).nullish(),
    updated: Day,
    body: z.string().optional(),
  });
}

const count = z.number().int().nonnegative();
const Duration = z.string().regex(/^\d{1,3}:[0-5]\d$/, { message: "m:ss で書く" });
const urls = z.array(z.url()).nullish();

export const Person = entity("person", {
  periods: z.array(Period).nullish(),
  affiliations: z
    .array(
      z.strictObject({
        organization: ref(["organizations"]),
        role: z.enum(["management", "label", "other"]),
        from: EdtfDate.nullish(),
        to: EdtfDate.nullish(),
        note: nullableText,
      }),
    )
    .nullish(),
  relation_to_matsuura: nullableText,
  // 以下は松浦本人だけ（docs/PRIVACY-POLICY.md §1。検査は validate.ts）
  birth_date: EdtfDate.nullish(),
  real_name: Name.nullish(),
  birthplace: nullableText,
  schools: z.array(z.string().min(1)).nullish(),
});

export const Group = entity("group", {
  kind: z.enum(["group", "unit", "shuffle", "project"]).nullish(),
  periods: z.array(Period).nullish(),
  members: z
    .array(
      z.strictObject({
        person: ref(["people"]),
        from: EdtfDate.nullish(),
        to: EdtfDate.nullish(),
        note: nullableText,
      }),
    )
    .nullish(),
  relation_to_matsuura: nullableText,
});

export const Organization = entity("organization", {
  kind: z.enum(["agency", "label", "production-company", "broadcaster", "publisher", "other"]),
  relations: z
    .array(
      z.strictObject({
        kind: z.enum(["management", "label", "production", "other"]),
        from: EdtfDate.nullish(),
        to: EdtfDate.nullish(),
        note: nullableText,
      }),
    )
    .nullish(),
});

export const Work = entity("work", {
  credits: z.array(Credit).nullish(),
  jasrac_code: z.string().regex(/^[0-9A-Z]{3}-[0-9]{4}-[0-9]$/).nullish(),
  lyrics_url: z.url().nullish(),
  cover_of: ref(["works"]).nullish(),
  tie_ups: z
    .array(
      z.strictObject({
        production: ref(["productions"]),
        kind: z.enum(["theme", "ending", "insert", "cm", "other"]),
        note: nullableText,
      }),
    )
    .nullish(),
});

export const Recording = entity("recording", {
  work: ref(["works"]),
  version: z.enum(["original", "remix", "live", "acoustic", "re-recording", "instrumental", "other"]),
  version_label: nullableText,
  recorded: EdtfDate.nullish(),
  duration: Duration.nullish(),
  artist_credit: ArtistCredit,
  credits: z.array(Credit).nullish(),
  streaming: Streaming.nullish(),
  official_urls: urls,
});

export const ReleaseGroup = entity("release-group", {
  kind: z.enum(["single", "album", "ep", "best", "compilation", "video", "digital-single", "other"]),
  // 名義の表記のない映画・ドラマ・番組の映像商品だけ省ける（D-123）
  artist_credit: ArtistCredit.nullish(),
  first_release_date: EdtfDate.nullish(),
  series_number: z.number().int().positive().nullish(),
  sales_reported: z
    .array(z.strictObject({ value: count, as_of: EdtfDate.nullish(), note: nullableText }))
    .nullish(),
  tie_ups: z.array(ref(["productions"])).nullish(),
}).refine((g) => g.artist_credit || g.kind === "video", {
  message: "artist_credit を書く（省けるのは映像作品だけ。D-123）",
  path: ["artist_credit"],
});

const Track = z
  .strictObject({
    disc: z.number().int().positive().nullish(),
    no: z.number().int().positive(),
    work: ref(["works"]).nullish(),
    recording: ref(["recordings"]).nullish(),
    title: nullableText,
    credits: z.array(Credit).nullish(),
    note: nullableText,
  })
  .refine((t) => t.recording || t.work || t.title, { message: "recording、work、title のどれかを書く（§5.3）" })
  // 音源の楽曲は音源の側に書く。トラックに重ねて書かない（docs/DECISIONS.md の D-018）
  .refine((t) => !(t.recording && t.work), { message: "recording があるときは work を書かない（音源の work を使う）" });

// 価格。yen は税抜（本体価格）を基本にする。発売時の表記は Release の price_at_release（D-019）
const Price = z.strictObject({ yen: count, tax: z.enum(["included", "excluded", "unknown"]) });

const Chapter = z.strictObject({
  disc: z.number().int().positive().nullish(),
  no: z.number().int().positive(),
  title: nullableText,
  // 公演の曲順の項目（`performances/<スラッグ>#<order>`）。公演の曲以外の章は null
  performance: ref(["performances"], { anchor: true }).nullish(),
  duration: Duration.nullish(),
  note: nullableText,
});

export const Release = entity("release", {
  release_group: ref(["release-groups"]),
  edition: nullableText,
  format: z.enum(["cd", "cd+dvd", "cd+blu-ray", "dvd", "blu-ray", "vhs", "cassette", "vinyl", "digital", "other"]),
  catalog_number: nullableText,
  jan: z.string().regex(/^\d{8}(\d{5})?$/).nullish(),
  release_date: EdtfDate.nullish(),
  price: Price.nullish(),
  price_at_release: Price.nullish(),
  label: ref(["organizations"]).nullish(),
  bonus: z.array(z.string().min(1)).nullish(),
  tracks: z.array(Track).nullish(),
  chapters: z.array(Chapter).nullish(),
  streaming: Streaming.nullish(),
});

export const Tour = entity("tour", {
  kind: z.enum(["solo", "joint", "fanclub", "dinner-show", "event", "other"]),
  period: Period.nullish(),
  performers: z.array(agentRef).nullish(),
  video: z.array(ref(["release-groups"])).nullish(),
});

const SetlistItem = z
  .strictObject({
    order: z.number().int().positive(),
    section: z.enum(["opening", "main", "encore", "double-encore", "medley", "other"]).nullish(),
    work: ref(["works"]).nullish(),
    // 楽曲が分からないとき（中の曲が分からないメドレーなど）の題名（D-022）
    title: nullableText,
    recording: ref(["recordings"]).nullish(),
    performers: z.array(agentRef).nullish(),
    medley: nullableText,
    partial: z.boolean().nullish(),
    note: nullableText,
  })
  .refine((s) => s.work || s.title, { message: "work か title のどちらかを書く" });

export const Performance = entity(
  "performance",
  {
    kind: z.enum(["concert", "tv", "radio", "event", "festival", "fanclub", "stage"]),
    tour: ref(["tours"]).nullish(),
    date: EdtfDate,
    slot: nullableText,
    venue: ref(["venues"]).nullish(),
    appearance: ref(["appearances"]).nullish(),
    production: ref(["productions"]).nullish(),
    performers: z.array(agentRef).nullish(),
    // 曲順の根拠。complete: 実際の公演の曲順が分かる／video: 映像作品の章の順で、抜けや入れ替えがありうる（D-024）
    setlist_basis: z.enum(["complete", "video"]).nullish(),
    setlist: z.array(SetlistItem).nullish(),
    attendance_reported: count.nullish(),
    duration_minutes: count.nullish(),
    video: z.array(ref(["releases"])).nullish(),
  },
  { named: false },
);

export const Venue = entity("venue", {
  prefecture: nullableText,
  address: nullableText,
  coordinates: z
    .strictObject({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) })
    .nullish(),
  capacity: count.nullish(),
});

// 放送枠。時期ごとに 1 件（D-025）。time は 24 時を超える深夜の表記（24:35）を許す
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const ScheduleItem = z.strictObject({
  as_of: EdtfDate,
  days: z.array(z.enum(DAYS)).min(1),
  time: z.string().regex(/^([0-2]\d):[0-5]\d-([0-2]\d):[0-5]\d$/, { message: "HH:MM-HH:MM で書く" }).nullish(),
  note: nullableText,
});

export const Production = entity("production", {
  kind: z.enum(["tv-program", "radio-program", "drama", "film", "stage", "cm", "web", "other"]),
  organizations: z.array(ref(["organizations"])).nullish(),
  period: Period.nullish(),
  regular: z.boolean().nullish(),
  schedule: z.array(ScheduleItem).nullish(),
  theme_songs: z.array(ref(["works"])).nullish(),
  matsuura_role: nullableText,
  // 映像商品（映画・ドラマ・番組の DVD など）。D-123
  video: z.array(ref(["release-groups"])).nullish(),
});

export const Appearance = entity(
  "appearance",
  {
    production: ref(["productions"]),
    episode: nullableText,
    date: EdtfDate,
    recorded: EdtfDate.nullish(),
    role: nullableText,
    billing: z.enum(["regular", "host", "guest", "lead", "supporting", "cameo", "other"]).nullish(),
    tier: Tier,
  },
  { named: false },
);

export const Publication = entity("publication", {
  kind: z.enum(["magazine", "photobook", "book", "mook", "other"]),
  magazine: nullableText,
  issue: nullableText,
  isbn: z.string().regex(/^(97[89])?\d{9}[\dX]$/).nullish(),
  release_date: EdtfDate.nullish(),
  publisher: ref(["organizations"]).nullish(),
  photographer: nullableText,
});

export const Feature = entity(
  "feature",
  {
    publication: ref(["publications"]),
    kind: z.enum(["cover", "gravure", "interview", "article", "announcement", "other"]),
    pages: nullableText,
    tier: Tier,
  },
  { named: false },
);

export const Award = entity("award", {
  organizer: nullableText,
  date: EdtfDate,
  category: nullableText,
  result: z.enum(["won", "nominated"]),
  recipient: agentRef,
  subject: anyRef.nullish(),
});

export const Milestone = entity(
  "milestone",
  {
    date: EdtfDate,
    kind: z.enum(["career", "release", "performance", "personal", "other"]),
    description: z.string().min(1),
    reported_only: z.boolean().nullish(),
    related: z.array(anyRef).nullish(),
  },
  { named: false },
);

export const Quote = entity(
  "quote",
  {
    speaker: agentRef,
    date: EdtfDate.nullish(),
    summary: z.string().min(1),
    excerpt: nullableText,
    context: nullableText,
    from: ref(["appearances", "features", "performances", "sources"]).nullish(),
  },
  { named: false },
);

export const CulturalReference = entity("cultural-reference", {
  kind: z.enum(["cover", "impersonation", "parody", "song-use", "meme", "other"]),
  subject: nullableText,
  subject_ref: anyRef.nullish(),
  date: EdtfDate.nullish(),
  targets: z.array(anyRef).nullish(),
  basis: z.enum(["commercial", "broadcast", "reported"]),
  description: z.string().min(1),
});

// 配信と映像の公開（D-136）。盤にならない配信（先行配信、着うた、着メロ）と、PV・リリックビデオ・公演の映像の公開を 1 件ずつ記録する
export const Distribution = entity(
  "distribution",
  {
    kind: z.enum(["download", "ringtone", "streaming", "video", "other"]),
    date: EdtfDate,
    end: EdtfDate.nullish(),
    platform: nullableText,
    organization: ref(["organizations"]).nullish(),
    targets: z.array(anyRef).nullish(),
    description: z.string().min(1),
  },
  { named: false },
);

export const News = entity(
  "news",
  {
    date: EdtfDate,
    kind: z.enum(["self", "works", "mention"]),
    summary: z.string().min(1),
    related: z.array(anyRef).nullish(),
    reflected: z.boolean().nullish(),
  },
  { named: false },
);

export const SOURCE_KINDS = ["web", "x", "physical", "library", "streaming", "import"] as const;
export const RANKS = ["A", "B", "C", "D"] as const;
export type Rank = (typeof RANKS)[number];

/** 出典。自身は出典を持たない（docs/SOURCE-POLICY.md） */
export const Source = z
  .strictObject({
    id: idOf("source"),
    type: z.literal("source"),
    title: z.string().min(1),
    kind: z.enum(SOURCE_KINDS),
    reliability: z.enum(RANKS),
    // 信頼度 D を例外として使う理由（D-007）
    d_reason: nullableText,
    url: z.url().nullish(),
    wayback: z.url().nullish(),
    private_copy: z.boolean().nullish(),
    publisher: nullableText,
    // 出典のデータの利用条件。CC0 で配れず、表示が要るものだけに書く。この出典の supports にある項目は、この条件で配る（D-109）
    license: z.enum(["CC-BY-4.0"]).nullish(),
    published: EdtfDate.nullish(),
    accessed: Day.nullish(),
    // 現物・図書館の資料の特定（盤や号の ID、ページなど）
    item: anyRef.nullish(),
    locator: nullableText,
    redirects: z.array(z.string()).nullish(),
    updated: Day,
    body: z.string().optional(),
  })
  .refine((s) => s.reliability !== "D" || !!s.d_reason, {
    message: "信頼度 D の出典には d_reason（例外とする理由）を書く",
    path: ["d_reason"],
  })
  .refine((s) => s.kind === "physical" || s.kind === "library" || !!s.url, {
    message: "web・x・streaming・import の出典には url を書く",
    path: ["url"],
  })
  .refine((s) => !s.url || new URL(s.url).hostname !== "ndlsearch.ndl.go.jp" || !!s.license, {
    message: "国立国会図書館サーチの書誌には license: CC-BY-4.0 を書く（D-109）",
    path: ["license"],
  });

export const SCHEMAS = {
  person: Person,
  group: Group,
  organization: Organization,
  work: Work,
  recording: Recording,
  "release-group": ReleaseGroup,
  release: Release,
  tour: Tour,
  performance: Performance,
  venue: Venue,
  production: Production,
  appearance: Appearance,
  publication: Publication,
  feature: Feature,
  award: Award,
  milestone: Milestone,
  quote: Quote,
  "cultural-reference": CulturalReference,
  distribution: Distribution,
  news: News,
  source: Source,
} as const satisfies Record<EntityType, z.ZodType>;
