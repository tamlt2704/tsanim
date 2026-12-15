/**
 * Sections: named parts of a scene (Manim's next_section), for rendering only some of it.
 *
 *     defscene("lesson",
 *       section("intro"),      play(...), play(...),
 *       section("proof"),      play(...),
 *       section("outro", { skip: true }), play(...));      // left out of the video for now
 *
 *     npx tsanim render lesson.ts --section proof         # only the proof
 *     npx tsanim render lesson.ts --from proof            # the proof and everything after it
 *
 * A scene is a pure function of time, so a section starts with everything the earlier sections
 * made already in place, without playing them: skipping costs nothing.
 */
import type { Scene, Step } from "./types.js";

/** Where a section is in its scene, in seconds. */
export interface SectionInfo {
  name: string;
  start: number;
  end: number;
  /** Marked `skip: true`: left out of rendered videos unless asked for. */
  skip: boolean;
}

/** Start a new section here. Everything up to the next `section` belongs to it. */
export function section(name: string, opts: { skip?: boolean } = {}): Step {
  return { dur: 0, anims: [], section: name, ...(opts.skip ? { skip: true } : {}) };
}

/**
 * The sections of a scene, in order. Steps before the first `section` form a section called
 * "start". A scene without sections has none.
 */
export function sections(sc: Scene): SectionInfo[] {
  const marks: { name: string; start: number; skip: boolean }[] = [];
  sc.steps.forEach((st, i) => {
    if (typeof st.section === "string") marks.push({ name: st.section, start: sc.starts[i], skip: !!st.skip });
  });
  if (marks.length === 0) return [];
  if (marks[0].start > 0) marks.unshift({ name: "start", start: 0, skip: false });
  return marks.map((m, i) => ({ ...m, end: i + 1 < marks.length ? marks[i + 1].start : sc.duration }));
}

/** What to render: a list of section names, and/or a from/to range given as section names or seconds. */
export interface RangeChoice {
  sections?: readonly string[];
  from?: string | number;
  to?: string | number;
  /** Also render sections marked `skip` (default false). */
  includeSkipped?: boolean;
}

/**
 * The time ranges [start, end] to render, in order, with touching ranges merged.
 * Throws with the list of section names when a name is unknown.
 */
export function renderRanges(sc: Scene, choice: RangeChoice = {}): [number, number][] {
  const all = sections(sc);
  const known = () => (all.length ? all.map(s => s.name).join(", ") : "none: add section(\"name\") steps to the scene");
  const find = (n: string): SectionInfo => {
    const s = all.find(x => x.name === n);
    if (!s) throw new Error(`no section "${n}". Sections: ${known()}`);
    return s;
  };
  const at = (v: string | number, edge: "start" | "end"): number => {
    if (typeof v === "number" || /^\d+(\.\d+)?$/.test(v)) {
      const t = Number(v);
      if (!(t >= 0 && t <= sc.duration)) throw new Error(`${t} s is outside the scene (0 to ${sc.duration.toFixed(2)} s)`);
      return t;
    }
    return find(v)[edge];
  };

  let ranges: [number, number][];
  if (choice.sections?.length) {
    ranges = choice.sections.map(n => { const s = find(n); return [s.start, s.end] as [number, number]; });
  } else {
    const t0 = choice.from !== undefined ? at(choice.from, "start") : 0;
    const t1 = choice.to !== undefined ? at(choice.to, "end") : sc.duration;
    if (!(t1 > t0)) throw new Error(`nothing to render between ${t0} s and ${t1} s`);
    const kept = all.filter(s => choice.includeSkipped || !s.skip);
    ranges = all.length === 0
      ? [[t0, t1]]
      : kept.map(s => [Math.max(t0, s.start), Math.min(t1, s.end)] as [number, number]).filter(([a, b]) => b > a);
    if (ranges.length === 0) throw new Error("every section in that range is marked skip (add --include-skipped to render them)");
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1] + 1e-9) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}
