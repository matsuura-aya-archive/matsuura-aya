// CC0 で配れない項目（D-109）。出典に license があるとき、その出典の supports にある項目は、出典の利用条件で配る
import { byId, str, type D } from "./data.ts";

export const CC_BY = "https://creativecommons.org/licenses/by/4.0/";
/** 国立国会図書館サーチの API の利用の明記（D-107） */
export const NDL_CREDIT = "国立国会図書館サーチの API で取得した、国立国会図書館の書誌データ";

export interface Licensed {
  source: string;
  /** supports のパス */
  fields: string[];
  license: string;
  attribution: string;
}

export function licensedFields(d: D): Licensed[] {
  return ((d.sources as D[] | undefined) ?? []).flatMap((s) => {
    const src = byId.get(str(s.ref))?.data as D | undefined;
    const fields = (s.supports as string[] | undefined) ?? [];
    if (src?.license !== "CC-BY-4.0" || !fields.length) return [];
    const attribution = str(src.url).startsWith("https://ndlsearch.ndl.go.jp/") ? NDL_CREDIT : str(src.publisher) || str(src.title);
    return [{ source: str(s.ref), fields, license: CC_BY, attribution }];
  });
}
