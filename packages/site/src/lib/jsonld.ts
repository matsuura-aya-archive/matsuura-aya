// schema.org の JSON-LD（#174。D-081、docs/research/web/05-urls-seo-machine.md §4）。
// - @id はページの URL に #entity を付けたもの。関係は @id の参照にして、同じ実体を書き直さない
// - 出典は citation（CreativeWork の型だけ。Person・Place などには付けない）
// - 生年月日など私生活の項目は載せない（PRIVACY-POLICY）。歌詞の本文は持たない
import { all, byId, str, type D } from "./data.ts";
import { externalUrls } from "./entity.ts";
import { titleOf } from "./html.ts";
import { CC_BY, licensedFields } from "./license.ts";
import { absUrl, apiUrl, pathOfId, SITE_URL } from "./urls.ts";

export const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";
export const WEBSITE_ID = `${SITE_URL}#website`;

const TYPE: Record<string, string> = {
  person: "Person", group: "MusicGroup", organization: "Organization", work: "MusicComposition", recording: "MusicRecording",
  "release-group": "MusicAlbum", release: "MusicRelease", tour: "EventSeries", performance: "MusicEvent", venue: "Place",
  appearance: "Event", publication: "CreativeWork", feature: "CreativeWork", award: "Thing", milestone: "Event", quote: "Quotation",
  "cultural-reference": "CreativeWork", distribution: "Event", news: "CreativeWork", source: "CreativeWork",
};
/** CreativeWork の下位の型（citation、license を付けられる） */
const CREATIVE = new Set(["MusicComposition", "MusicRecording", "MusicAlbum", "MusicRelease", "CreativeWork", "Quotation", "TVSeries", "RadioSeries", "Movie", "CreativeWorkSeries"]);
const PRODUCTION: Record<string, string> = { "tv-program": "TVSeries", "radio-program": "RadioSeries", drama: "TVSeries", film: "Movie" };
const RELEASE_TYPE: Record<string, string> = { single: "SingleRelease", album: "AlbumRelease", best: "AlbumRelease", ep: "EPRelease", "digital-single": "SingleRelease" };
const FORMAT: Record<string, string> = { cd: "CDFormat", dvd: "DVDFormat", digital: "DigitalFormat", vinyl: "VinylFormat", cassette: "CassetteFormat", "cd+dvd": "CDFormat", "cd+blu-ray": "CDFormat" };

/** 実体の @id（ページの URL ＋ #entity） */
export const entityId = (id: unknown) => `${absUrl(pathOfId(str(id).split("#")[0]!))}#entity`;
const ref = (id: unknown) => (byId.has(str(id).split("#")[0]!) ? { "@id": entityId(id) } : undefined);
const refs = (ids: unknown) => ((Array.isArray(ids) ? ids : []) as unknown[]).map(ref).filter(Boolean);
/** 日付は確かな形（YYYY、YYYY-MM、YYYY-MM-DD）のときだけ */
const date = (v: unknown) => (/^\d{4}(-\d{2}){0,2}$/.test(str(v)) ? str(v) : undefined);
const wikidataEntity = (u: string) => u.replace("https://www.wikidata.org/wiki/", "https://www.wikidata.org/entity/");
const clean = (o: D): D => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)));

function names(d: D): D {
  const n = (d.name as D | null | undefined) ?? {};
  const alt = [
    n.kana ? { "@language": "ja-Hira", "@value": n.kana } : undefined,
    n.romaji ? { "@language": "ja-Latn", "@value": n.romaji } : undefined,
    n.en ? { "@language": "en", "@value": n.en } : undefined,
    ...((d.aliases as string[] | undefined) ?? []),
  ].filter(Boolean);
  return { name: titleOf(d), alternateName: alt };
}

function creditsOf(d: D, role: string) {
  return ((d.credits as D[] | undefined) ?? []).filter((c) => c.role === role).map((c) => (c.ref ? ref(c.ref) : { "@type": "Person", name: str(c.as) })).filter(Boolean);
}
const artists = (credit: D | undefined) => ((credit?.parts as D[] | undefined) ?? []).map((p) => (p.ref ? ref(p.ref) : { "@type": "MusicGroup", name: str(p.as) })).filter(Boolean);

/** 種類ごとの関係と項目 */
function specific(d: D, type: string): D {
  switch (type) {
    case "work":
      return { composer: creditsOf(d, "composer"), lyricist: creditsOf(d, "lyricist"), recordedAs: all("recording").filter((r) => r.data.work === d.id).map((r) => ref(r.data.id)), inLanguage: "ja" };
    case "recording":
      return { recordingOf: ref(d.work), byArtist: artists(d.artist_credit), duration: /^(\d+):(\d{2})$/.test(str(d.duration)) ? str(d.duration).replace(/^(\d+):(\d{2})$/, "PT$1M$2S") : undefined };
    case "release-group":
      return {
        byArtist: artists(d.artist_credit),
        datePublished: date(d.first_release_date),
        albumReleaseType: RELEASE_TYPE[str(d.kind)] ? `https://schema.org/${RELEASE_TYPE[str(d.kind)]}` : undefined,
        albumRelease: all("release").filter((r) => r.data.release_group === d.id).map((r) => ref(r.data.id)),
      };
    case "release":
      return {
        releaseOf: ref(d.release_group),
        catalogNumber: d.catalog_number ?? undefined,
        gtin13: /^\d{13}$/.test(str(d.jan)) ? str(d.jan) : undefined,
        datePublished: date(d.release_date),
        musicReleaseFormat: FORMAT[str(d.format)] ? `https://schema.org/${FORMAT[str(d.format)]}` : undefined,
        recordLabel: ref(d.label),
      };
    case "group":
      return { member: ((d.members as D[] | undefined) ?? []).map((m) => ref(m.person)).filter(Boolean) };
    case "tour":
      return { subEvent: all("performance").filter((p) => p.data.tour === d.id).map((p) => ref(p.data.id)), startDate: date(d.period?.from), endDate: date(d.period?.to) };
    case "performance":
      return {
        startDate: date(d.date),
        location: ref(d.venue),
        performer: refs(d.performers),
        superEvent: ref(d.tour),
        workPerformed: [...new Set(((d.setlist as D[] | undefined) ?? []).map((s) => str(s.work)).filter(Boolean))].map(ref).filter(Boolean),
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      };
    case "venue":
      return {
        address: d.prefecture || d.address ? clean({ "@type": "PostalAddress", addressCountry: "JP", addressRegion: d.prefecture ?? undefined, streetAddress: d.address ?? undefined }) : undefined,
        geo: d.coordinates?.lat !== undefined ? { "@type": "GeoCoordinates", latitude: d.coordinates.lat, longitude: d.coordinates.lon } : undefined,
        maximumAttendeeCapacity: typeof d.capacity === "number" ? d.capacity : undefined,
      };
    case "milestone":
      return { startDate: date(d.date), description: str(d.description), about: ref("people/matsuura-aya") };
    case "quote":
      return { creator: ref(d.speaker), text: str(d.excerpt) || undefined, description: str(d.summary), isBasedOn: ref(d.from), copyrightNotice: "引用した発言の著作権は発言者にあり、CC0 の対象外です" };
    case "source":
      return { url: d.url ?? undefined, publisher: d.publisher ? { "@type": "Organization", name: str(d.publisher) } : undefined, datePublished: date(d.published), archivedAt: d.wayback ?? undefined };
    default:
      return {};
  }
}

/** 実体のページの JSON-LD */
export function entityJsonLd(d: D): D {
  const type = str(d.type);
  const t = type === "production" ? (PRODUCTION[str(d.kind)] ?? "CreativeWork") : type === "release-group" && d.kind === "video" ? "CreativeWork" : (TYPE[type] ?? "Thing");
  const page = absUrl(pathOfId(str(d.id)));
  const creative = CREATIVE.has(t);
  const sources = ((d.sources as D[] | undefined) ?? []).map((s) => byId.get(str(s.ref))?.data as D | undefined).filter(Boolean) as D[];
  const sp = specific(d, type === "release-group" && d.kind === "video" ? "release-group" : type);
  // 映像作品は MusicAlbum でないので、MusicAlbum だけの項目を CreativeWork の項目に置き換える
  if (t === "CreativeWork" && type === "release-group") {
    sp.creator = sp.byArtist;
    sp.workExample = sp.albumRelease;
    delete sp.byArtist;
    delete sp.albumRelease;
    delete sp.albumReleaseType;
  }
  if (!creative) delete sp.datePublished;
  return clean({
    "@context": "https://schema.org",
    "@type": t,
    "@id": `${page}#entity`,
    url: page,
    mainEntityOfPage: page,
    ...names(d),
    sameAs: externalUrls(d).map(wikidataEntity),
    ...sp,
    citation: creative && type !== "source" ? sources.map((s) => clean({ "@type": "CreativeWork", "@id": entityId(s.id), name: str(s.title), url: s.url ?? undefined })) : undefined,
    license: creative ? (licensedFields(d).length ? [CC0, CC_BY] : CC0) : undefined,
    creditText: creative ? [...new Set(licensedFields(d).map((l) => `${l.attribution}（CC BY 4.0）`))].join("、") || undefined : undefined,
    isAccessibleForFree: creative ? true : undefined,
    dateModified: creative ? date(d.updated) : undefined,
    subjectOf: creative ? undefined : { "@type": "WebPage", "@id": page, url: page, dateModified: date(d.updated), license: CC0, isPartOf: { "@id": WEBSITE_ID } },
    isPartOf: creative ? { "@id": WEBSITE_ID } : undefined,
    encoding: [
      { "@type": "MediaObject", encodingFormat: "application/json", contentUrl: absUrl(apiUrl(str(d.id), "json")) },
      { "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: absUrl(apiUrl(str(d.id), "md")) },
    ].filter(() => creative),
  });
}

/** 実体のページの head（JSON-LD と、機械向けの JSON・Markdown への案内） */
export function entityHead(d: D) {
  return [
    { tag: "script", attrs: { type: "application/ld+json" }, content: JSON.stringify(entityJsonLd(d)).replace(/</g, "\\u003c") },
    { tag: "link", attrs: { rel: "alternate", type: "application/json", href: apiUrl(str(d.id), "json") } },
    { tag: "link", attrs: { rel: "alternate", type: "text/markdown", href: apiUrl(str(d.id), "md") } },
  ];
}
