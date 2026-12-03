// 確認状態の計算（docs/adr/0002）。サイト、網羅率、aya queue、MCP はすべてここを使う
import type { Rank } from "./entities.ts";
import { covers, formatPath, leaves, parsePath, requiredLeaves, type Path } from "./paths.ts";

export type FieldState = "verified" | "unverified" | "conflict" | "missing";
export type EntityState = "verified" | "partial" | "unverified";

export interface SourceInfo {
  reliability: Rank;
  kind: string;
}

export interface FieldSupport {
  ref: string;
  reliability: Rank | null;
  kind: string | null;
}

export interface FieldStatus {
  path: string;
  state: FieldState;
  supports: FieldSupport[];
  /** 現物の出典で支えられている */
  physical: boolean;
  /** 解決済みの食い違い（理由を表示に添える。D-005） */
  resolvedConflict: string | null;
}

export interface EntityStatus {
  id: string;
  state: EntityState;
  /** 出典が必須の項目すべてが、現物の出典で支えられている（D-006） */
  physical: boolean;
  fields: FieldStatus[];
  counts: Record<FieldState, number>;
  /** どの項目にも当たらない `supports` のパス、書き方の誤り */
  danglingSupports: { ref: string; path: string; reason: string }[];
  /** どの項目にも当たらない `conflicts[].field` */
  danglingConflicts: string[];
  /** 出典として存在しない参照 */
  unknownSources: string[];
}

const VERIFYING: ReadonlySet<Rank> = new Set(["A", "B"]);

interface ParsedSupport {
  ref: string;
  path: Path;
}

interface ParsedConflict {
  path: Path;
  resolved: boolean;
  reason: string | null;
}

type Data = Record<string, unknown>;

export function computeStatus(data: Data, sources: ReadonlyMap<string, SourceInfo>): EntityStatus {
  const id = String(data.id ?? "");
  const all = leaves(data);
  const required = requiredLeaves(data);

  const danglingSupports: EntityStatus["danglingSupports"] = [];
  const unknownSources = new Set<string>();
  const supports: ParsedSupport[] = [];
  for (const s of (data.sources as { ref?: unknown; supports?: unknown }[] | undefined) ?? []) {
    const ref = String(s?.ref ?? "");
    if (!sources.has(ref)) unknownSources.add(ref);
    for (const text of Array.isArray(s?.supports) ? s.supports : []) {
      let path: Path;
      try {
        path = parsePath(String(text));
      } catch (e) {
        danglingSupports.push({ ref, path: String(text), reason: (e as Error).message });
        continue;
      }
      if (!all.some((leaf) => covers(path, leaf.path))) {
        danglingSupports.push({ ref, path: String(text), reason: "この項目に値がない" });
        continue;
      }
      supports.push({ ref, path });
    }
  }

  const danglingConflicts: string[] = [];
  const conflicts: ParsedConflict[] = [];
  for (const c of (data.conflicts as { field?: unknown; adopted?: unknown; reason?: unknown }[] | undefined) ?? []) {
    let path: Path;
    try {
      path = parsePath(String(c?.field ?? ""));
    } catch {
      danglingConflicts.push(String(c?.field ?? ""));
      continue;
    }
    if (!all.some((leaf) => covers(path, leaf.path))) {
      danglingConflicts.push(formatPath(path));
      continue;
    }
    const reason = typeof c.reason === "string" && c.reason ? c.reason : null;
    conflicts.push({ path, resolved: c.adopted !== undefined && reason !== null, reason });
  }

  const fields: FieldStatus[] = required.map((leaf) => {
    const fieldSupports: FieldSupport[] = supports
      .filter((s) => covers(s.path, leaf.path))
      .map((s) => {
        const info = sources.get(s.ref);
        return { ref: s.ref, reliability: info?.reliability ?? null, kind: info?.kind ?? null };
      });
    const known = fieldSupports.filter((s) => s.reliability !== null);
    const physical = known.some((s) => s.kind === "physical" && s.reliability !== "D");
    const relevant = conflicts.filter((c) => covers(c.path, leaf.path));
    const unresolved = relevant.find((c) => !c.resolved);
    const resolved = relevant.find((c) => c.resolved);

    let state: FieldState;
    if (unresolved) state = "conflict";
    else if (known.some((s) => VERIFYING.has(s.reliability!))) state = "verified";
    else if (known.length > 0) state = "unverified";
    else state = "missing";

    return {
      path: leaf.text,
      state,
      supports: fieldSupports,
      physical,
      resolvedConflict: !unresolved && resolved ? resolved.reason : null,
    };
  });

  const counts: Record<FieldState, number> = { verified: 0, unverified: 0, conflict: 0, missing: 0 };
  for (const f of fields) counts[f.state] += 1;

  let state: EntityState;
  if (fields.length > 0 && counts.verified === fields.length) state = "verified";
  else if (counts.verified > 0) state = "partial";
  else state = "unverified";

  return {
    id,
    state,
    physical: fields.length > 0 && fields.every((f) => f.physical),
    fields,
    counts,
    danglingSupports,
    danglingConflicts,
    unknownSources: [...unknownSources],
  };
}
