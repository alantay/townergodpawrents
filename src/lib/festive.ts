// Homepage-only Singapore festive calendar and seasonal copy.
// Dates live in src/data/occasions.json (same hand-kept pattern as away.json):
// fixed MM-DD windows for Christmas, New Year and National Day, plus explicit
// dates for CNY, Hari Raya Puasa and Deepavali (2026–2027 from MOM's gazetted
// list; 2028 entries are provisional projections until MOM confirms them).
// Diary pages stay quiet (ADR 0007).

import raw from "../data/occasions.json" with { type: "json" };

export const OCCASION_IDS = [
  "christmas",
  "new-year",
  "cny",
  "hari-raya",
  "national-day",
  "deepavali",
] as const;

export type OccasionId = (typeof OCCASION_IDS)[number];

export interface OccasionWindow {
  start: string;
  end: string;
  days: Record<string, string>;
}

export interface OccasionDates {
  id: OccasionId;
  label: string;
  fixed?: OccasionWindow;
  dates?: OccasionWindow[];
}

export interface OccasionCopy {
  peel: string;
  defaultDayName: string;
  patLines: string[];
  rummageLine: string;
  leftoverLine: string;
  propAria: string;
  propNotes: string[];
  /** Optional seasonal dog voucher lines (e.g. CNY ang bao). */
  voucherLines?: string[];
  /** SVG path(s) inside a 32x32 viewBox for rising pat marks. */
  markPath: string;
}

export interface OccasionConfig extends OccasionDates, OccasionCopy {}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_DAY = /^\d{2}-\d{2}$/;

const COPY: Record<OccasionId, OccasionCopy> = {
  christmas: {
    peel: "nice list?",
    defaultDayName: "Christmas Day",
    patLines: [
      "Is dis box for me",
      "i helped untangle",
      "Did santa bring snacc",
    ],
    rummageLine: "Wrapping paper, chewed. The present survived.",
    leftoverLine: "One bit of ribbon. We thought we'd got it all.",
    propAria: "Kraft Christmas present, tap to unwrap",
    propNotes: [
      "Corner ripped. The wrapping is going first.",
      "Ribbon did not survive.",
      "Blue squirrel plushie. Straight into the mouth.",
    ],
    markPath: "M16 5l5 7h-3l4 6h-3l4 6H9l4-6h-3l4-6h-3Z",
  },
  "new-year": {
    peel: "bed by 10",
    defaultDayName: "New Year's Eve",
    patLines: [
      "Why sky go boom",
      "Wake me for breakfast",
      "New year same snacc pls",
    ],
    rummageLine: "A party horn nobody remembers blowing.",
    leftoverLine: "Last year's fur. Still here.",
    propAria: "Daily wall calendar, tap to tear off the page",
    propNotes: [
      "We all slept through midnight.",
      "Resolution to vacuum more: already broken.",
      "Same sofa. Same fur. New year.",
    ],
    markPath: "M16 4l2.5 7.5L26 14l-7.5 2.5L16 24l-2.5-7.5L6 14l7.5-2.5Z",
  },
  cny: {
    peel: "ang bao?",
    defaultDayName: "Chinese New Year",
    patLines: [
      "Where my ang bao",
      "i can hear the pineapple tart tin",
      "Got bak kwa for me?",
    ],
    rummageLine: "A mandarin orange under the sofa. Nobody owns up.",
    leftoverLine: "One empty ang bao. A lot of fur.",
    propAria: "Red-lid pineapple tart tub, tap to open",
    propNotes: [
      "The red lid only needs to twist once.",
      "Three tarts gone before anyone sat down.",
      "Crumbs on the floor. Vacuum on standby.",
    ],
    voucherLines: [
      "No bath pass",
      "Extra walkies",
      "Bak kwa tax",
      "Sofa dibs",
    ],
    markPath: "M16 10a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM16 10c0-3 2-5 5-5M16 10c-2-2-4-2-5-1",
  },
  "hari-raya": {
    peel: "kuih patrol",
    defaultDayName: "Hari Raya Puasa",
    patLines: [
      "Can i come open house",
      "The biscuit tin is open",
      "Smell like kuih bangkit",
    ],
    rummageLine: "A blue cookie tin. Sewing kit inside, as usual.",
    leftoverLine: "One green packet. Already opened.",
    propAria: "Blue cookie tin, tap to pop the lid",
    propNotes: [
      "Sewing kit inside, as usual.",
      "Actual kuih bangkit! Keep out of paw reach.",
      "Selamat Hari Raya from the sofa.",
    ],
    markPath: "M21 7a10 10 0 1 0 0 18a9.2 9.2 0 1 1 0-18Z",
  },
  "national-day": {
    peel: "home team",
    defaultDayName: "National Day",
    patLines: [
      "What is dat jet noise",
      "i stayed home for the parade",
      "Fireworks again. No thank u",
    ],
    rummageLine: "A flag from last year's fun pack.",
    leftoverLine: "A red shirt covered in white fur. Looks festive enough.",
    propAria: "Singapore HDB stamp, launch flypast and read National Day note",
    propNotes: [
      "Five jets just rattled the Towner windows.",
      "Flypast over the block. Dogs unimpressed.",
    ],
    markPath: "M16 5l3.2 6.8l7.5 1l-5.5 5.2l1.4 7.4L16 21.8L9.4 25.4l1.4-7.4L5.3 12.8l7.5-1Z",
  },
  deepavali: {
    peel: "diya duty",
    defaultDayName: "Deepavali",
    patLines: [
      "Pretty lights. Still no snacc",
      "U dropped a murukku. i saw",
      "i kept the warm spot",
    ],
    rummageLine: "Murukku crumbs. Someone had a snack.",
    leftoverLine: "One flower petal. Three tufts of fur.",
    propAria: "Clay diya lamp, tap to light",
    propNotes: [
      "First lamp lit along the corridor.",
      "Two lit. One more for the full glow.",
      "Bright lights on the windowsill. Warm spot claimed.",
    ],
    markPath: "M16 5c4 5 5 9 0 14c-5-5-4-9 0-14ZM8 21q8-3 16 0q-3 6-8 6q-5 0-8-6Z",
  },
};

function validateOccasion(entry: OccasionDates): OccasionConfig {
  if (!(OCCASION_IDS as readonly string[]).includes(entry.id)) {
    throw new Error(`[festive] unknown occasion id "${entry.id}" in src/data/occasions.json`);
  }
  if (!!entry.fixed === !!entry.dates) {
    throw new Error(`[festive] ${entry.id}: provide either "fixed" or "dates", not both`);
  }
  if (entry.fixed) {
    if (!MONTH_DAY.test(entry.fixed.start) || !MONTH_DAY.test(entry.fixed.end)) {
      throw new Error(`[festive] ${entry.id}: fixed dates must look like MM-DD`);
    }
    for (const key of Object.keys(entry.fixed.days)) {
      if (!MONTH_DAY.test(key)) throw new Error(`[festive] ${entry.id}: invalid fixed day "${key}"`);
    }
  }
  if (entry.dates) {
    for (const w of entry.dates) {
      if (!ISO_DAY.test(w.start) || !ISO_DAY.test(w.end) || w.end < w.start) {
        throw new Error(`[festive] ${entry.id}: invalid date window ${w.start}..${w.end}`);
      }
      for (const key of Object.keys(w.days)) {
        if (!ISO_DAY.test(key)) throw new Error(`[festive] ${entry.id}: invalid date day "${key}"`);
      }
    }
  }
  return { ...entry, ...COPY[entry.id] };
}

export const occasions: OccasionConfig[] = (raw as unknown as OccasionDates[]).map(validateOccasion);

/** Warn at build time when moving holiday dates are running out. */
export function warnOnExpiringOccasions(todayISO: string, list: OccasionDates[] = occasions): void {
  const year = Number(todayISO.slice(0, 4));
  for (const o of list) {
    if (!o.dates || !o.dates.length) continue;
    const lastYear = Math.max(...o.dates.map((w) => Number(w.end.slice(0, 4))));
    if (year >= lastYear) {
      console.warn(
        `[festive] ${o.id}: dates in src/data/occasions.json end in ${lastYear}. Add MOM's next year when announced.`,
      );
    }
  }
}

export interface FestiveMatch {
  active: OccasionConfig | null;
  dayName: string | null;
  leftover: OccasionConfig | null;
  forced: boolean;
}

/**
 * Resolves the homepage festive occasion for a Singapore YYYY-MM-DD date.
 * Serialized into index.astro as plain source (fn.toString()), so keep it
 * completely self-contained with no external imports or closures.
 */
export function resolveFestive(
  todayISO: string,
  list: OccasionConfig[],
  override?: string | null,
): FestiveMatch {
  const clean = (override || "").trim().toLowerCase();
  if (clean === "off" || clean === "none") {
    return { active: null, dayName: null, leftover: null, forced: false };
  }
  if (clean) {
    const picked = list.find((o) => o.id === clean);
    if (picked) {
      return { active: picked, dayName: picked.defaultDayName, leftover: null, forced: true };
    }
  }

  function shiftDay(iso: string, delta: number): string {
    const d = new Date(Date.parse(iso + "T00:00:00Z") + delta * 86400000);
    return d.toISOString().slice(0, 10);
  }

  function fixedWindowsFor(
    fixed: { start: string; end: string; days: Record<string, string> },
    year: number,
  ): { start: string; end: string; days: Record<string, string> }[] {
    const wraps = fixed.start > fixed.end;
    const years = wraps ? [year - 1, year] : [year];
    return years.map((y) => {
      const endY = wraps ? y + 1 : y;
      const days: Record<string, string> = {};
      Object.keys(fixed.days).forEach((md) => {
        const dy = wraps && md <= fixed.end ? endY : y;
        days[dy + "-" + md] = fixed.days[md];
      });
      return { start: y + "-" + fixed.start, end: endY + "-" + fixed.end, days };
    });
  }

  const year = Number(todayISO.slice(0, 4));
  const yesterdayISO = shiftDay(todayISO, -1);

  type Hit = { occ: OccasionConfig; dayName: string | null; dist: number; core: string };
  const hits: Hit[] = [];
  let leftover: OccasionConfig | null = null;

  for (const occ of list) {
    const windows = occ.fixed ? fixedWindowsFor(occ.fixed, year) : occ.dates || [];
    for (const w of windows) {
      if (w.start <= todayISO && todayISO <= w.end) {
        const dayName = w.days[todayISO] || null;
        const cores = Object.keys(w.days).sort();
        const todayMs = Date.parse(todayISO + "T00:00:00Z");
        let bestDist = Infinity;
        let bestCore = w.start;
        for (const c of cores) {
          const dist = Math.abs(Date.parse(c + "T00:00:00Z") - todayMs) / 86400000;
          if (dist < bestDist) {
            bestDist = dist;
            bestCore = c;
          }
        }
        hits.push({ occ, dayName, dist: bestDist, core: bestCore });
      } else if (!leftover && w.end === yesterdayISO) {
        leftover = occ;
      }
    }
  }

  if (hits.length > 0) {
    hits.sort((a, b) => a.dist - b.dist || (a.core < b.core ? -1 : a.core > b.core ? 1 : 0));
    return { active: hits[0].occ, dayName: hits[0].dayName, leftover: null, forced: false };
  }

  return { active: null, dayName: null, leftover, forced: false };
}

export const festiveJs = `window.__tgpResolveFestive = ${resolveFestive.toString()};`;
