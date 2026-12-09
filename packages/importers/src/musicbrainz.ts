// MusicBrainz の API（https://musicbrainz.org/doc/MusicBrainz_API）。データは CC0
import { fromMusicBrainz } from "./dates.ts";
import { fetchJson, type FetchOptions } from "./http.ts";

export const MB_API = "https://musicbrainz.org/ws/2";
export const MATSUURA_MBID = "6f11f22e-2a8f-48cc-b1b3-79760d317f76";

export interface MbReleaseGroup {
  mbid: string;
  title: string;
  primaryType: string | null;
  secondaryTypes: string[];
  firstReleaseDate: string | null;
  disambiguation: string | null;
}

interface RawReleaseGroup {
  id: string;
  title: string;
  "primary-type"?: string | null;
  "secondary-types"?: string[];
  "first-release-date"?: string;
  disambiguation?: string;
}

export function parseReleaseGroup(raw: RawReleaseGroup): MbReleaseGroup {
  return {
    mbid: raw.id,
    title: raw.title,
    primaryType: raw["primary-type"] ?? null,
    secondaryTypes: raw["secondary-types"] ?? [],
    firstReleaseDate: fromMusicBrainz(raw["first-release-date"]),
    disambiguation: raw.disambiguation || null,
  };
}

/** アーティストの名義に含まれる作品（release group）をすべて取る */
export async function artistReleaseGroups(artistMbid: string, options: FetchOptions = {}): Promise<MbReleaseGroup[]> {
  const out: MbReleaseGroup[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await fetchJson<{ "release-group-count": number; "release-groups": RawReleaseGroup[] }>(
      `${MB_API}/release-group?artist=${artistMbid}&limit=100&offset=${offset}&fmt=json`,
      options,
    );
    out.push(...page["release-groups"].map(parseReleaseGroup));
    if (offset + 100 >= page["release-group-count"] || page["release-groups"].length === 0) break;
  }
  return out;
}

/** 品番で盤を探し、その盤の作品（release group）を返す。松浦の名義でない盤（他の歌手の楽曲、PLAN §5.3）に使う */
export async function releaseGroupsByCatalog(catalogs: string[], options: FetchOptions = {}): Promise<MbReleaseGroup[]> {
  const out = new Map<string, MbReleaseGroup>();
  for (const c of catalogs) {
    const res = await fetchJson<{ releases?: { "catalog-number"?: string; "label-info"?: { "catalog-number"?: string }[]; "release-group"?: RawReleaseGroup }[] }>(
      `${MB_API}/release?query=${encodeURIComponent(`catno:"${c}"`)}&limit=10&fmt=json`,
      options,
    );
    for (const r of res.releases ?? []) {
      const nos = (r["label-info"] ?? []).map((l) => l["catalog-number"]?.toUpperCase());
      if (r["release-group"] && nos.includes(c.toUpperCase())) out.set(r["release-group"].id, parseReleaseGroup(r["release-group"]));
    }
  }
  return [...out.values()];
}

export const mbUrl = (kind: string, mbid: string) => `https://musicbrainz.org/${kind}/${mbid}`;

export interface MbRelease {
  mbid: string;
  title: string;
  date: string | null;
  catalogNumbers: string[];
  releaseGroup: string;
}

interface RawRelease {
  id: string;
  title: string;
  date?: string;
  "label-info"?: { "catalog-number"?: string | null }[];
  "release-group": { id: string };
}

export function parseRelease(raw: RawRelease): MbRelease {
  return {
    mbid: raw.id,
    title: raw.title,
    date: fromMusicBrainz(raw.date),
    catalogNumbers: (raw["label-info"] ?? []).map((l) => l["catalog-number"]).filter((c): c is string => Boolean(c)),
    releaseGroup: raw["release-group"].id,
  };
}

/**
 * 作品（release group）の盤（release）をすべて取る。品番（catalog number）付き。
 * アーティストから盤をたどる API は 100 件で打ち切られるので、作品ごとに取る
 */
export async function releaseGroupReleases(rgMbid: string, options: FetchOptions = {}): Promise<MbRelease[]> {
  const out: MbRelease[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await fetchJson<{ "release-count": number; releases: Omit<RawRelease, "release-group">[] }>(
      `${MB_API}/release?release-group=${rgMbid}&inc=labels&limit=100&offset=${offset}&fmt=json`,
      options,
    );
    out.push(...page.releases.map((r) => parseRelease({ ...r, "release-group": { id: rgMbid } })));
    if (offset + 100 >= page["release-count"] || page.releases.length === 0) break;
  }
  return out;
}

/**
 * 曲にだけ名前がある盤（V.A. のオムニバスなど。盤の名義にはない）を、作品（release group）ごとにまとめて取る。
 * MusicBrainz の track_artist は、盤の名義にその人がいるものを返さない
 */
export async function trackArtistReleases(artistMbid: string, options: FetchOptions = {}): Promise<{ groups: MbReleaseGroup[]; releases: MbRelease[] }> {
  const groups = new Map<string, MbReleaseGroup>();
  const releases: MbRelease[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await fetchJson<{ "release-count": number; releases: (RawRelease & { "release-group": RawReleaseGroup })[] }>(
      `${MB_API}/release?track_artist=${artistMbid}&inc=release-groups+labels&limit=100&offset=${offset}&fmt=json`,
      options,
    );
    for (const r of page.releases) {
      releases.push(parseRelease(r));
      if (!groups.has(r["release-group"].id)) groups.set(r["release-group"].id, parseReleaseGroup(r["release-group"]));
    }
    if (offset + 100 >= page["release-count"] || page.releases.length === 0) break;
  }
  return { groups: [...groups.values()], releases };
}
