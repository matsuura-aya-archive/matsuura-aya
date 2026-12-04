// 外部の日付を、このリポジトリの日付（docs/STYLE.md §3）にする

/** MusicBrainz の日付（"", YYYY, YYYY-MM, YYYY-MM-DD）。空なら null */
export function fromMusicBrainz(value: string | undefined | null): string | null {
  if (!value) return null;
  return /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value) ? value : null;
}

/** Wikidata の時刻と精度（11 = 日、10 = 月、9 = 年）。それより粗い精度は null */
export function fromWikidata(time: string | undefined | null, precision: number | string | undefined | null): string | null {
  if (!time) return null;
  const m = /^\+?(\d{4})-(\d{2})-(\d{2})T/.exec(time);
  if (!m) return null;
  const p = Number(precision);
  if (p >= 11) return `${m[1]}-${m[2]}-${m[3]}`;
  if (p === 10) return `${m[1]}-${m[2]}`;
  if (p === 9) return m[1]!;
  return null;
}
