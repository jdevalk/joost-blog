// Helpers shared by the CMS market share report pages.
// The pages read only the JSON files in src/data/cms-market-share, which
// scripts/cms-market-share/refresh.mjs writes.

export const NO_CMS = 'No CMS';
export const NO_CMS_LABEL = 'No CMS detected';
// The queries are published by src/pages/cms-market-share/queries/[file].sql.ts.
export const REPO_SQL_URL = '/cms-market-share/queries';

// Warm, like the rest of the site. Teal, blue and olive keep neighbours apart.
const PALETTE = [
    '#9c2136',
    '#e0662e',
    '#dc9a12',
    '#1f7d78',
    '#5b2a5e',
    '#c4568a',
    '#76852b',
    '#c08a68',
    '#3f6291',
    '#7a4a21',
    '#e58f7b',
    '#2f5a3c',
    '#b8860b',
    '#8c6bb0',
    '#4f1d2e',
    '#e3b75c',
    '#6fa39a',
    '#a3472b'
];
const GREY = '#a08a80';
const SLATE = '#5c4450';

/** Gives every name a fixed colour, in the order given. */
export function colorMap(names: string[]): Record<string, string> {
    const map: Record<string, string> = { [NO_CMS]: GREY, [NO_CMS_LABEL]: GREY, 'Other CMS': SLATE };
    let i = 0;
    for (const name of names) {
        if (!map[name]) map[name] = PALETTE[i++ % PALETTE.length]!;
    }
    return map;
}

// The crawl grew a lot in these periods. "New" sites then are mostly sites added to the crawl.
export const BANDS = [
    { from: '2019-01', to: '2019-12', label: 'Crawl grew' },
    { from: '2022-01', to: '2022-12', label: 'Crawl grew' }
];

export const label = (name: string) => (name === NO_CMS ? NO_CMS_LABEL : name);

export function monthLabel(month: string): string {
    return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export const fmtInt = (n: number | null | undefined) => (n === null || n === undefined ? 'n/a' : Math.round(n).toLocaleString('en-US'));

export function pct(part: number | null | undefined, total: number | null | undefined): number | null {
    if (part === null || part === undefined || !total) return null;
    return (100 * part) / total;
}

export const fmtPct = (v: number | null, digits = 2) => (v === null ? 'n/a' : `${v.toFixed(digits)}%`);

/** A change in percentage points, with a sign. */
export function fmtPoints(v: number | null, digits = 2): string {
    if (v === null) return 'n/a';
    const rounded = Number(v.toFixed(digits));
    return `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${Math.abs(rounded).toFixed(digits)}`;
}

export const round = (v: number | null, digits = 2) => (v === null ? null : Number(v.toFixed(digits)));

/** Share per month, as numbers rounded for charts. */
export function shares(counts: (number | null)[], totals: (number | null)[]): (number | null)[] {
    return counts.map((c, i) => round(pct(c, totals[i])));
}

/** Zeros before a technology was first detected become gaps, so charts do not draw a line at zero. */
export function gapBeforeFirst<T extends number | null>(values: T[]): (T | null)[] {
    const first = values.findIndex((v) => v !== null && v > 0);
    return values.map((v, i) => (first === -1 || i < first ? null : v));
}

export interface ChartDataset {
    label: string;
    color: string;
    pct?: (number | null)[];
    count?: (number | null)[];
    dashed?: boolean;
    group?: string;
    hidden?: boolean;
}

export interface ChartConfig {
    type: 'line' | 'bar';
    labels: string[];
    datasets: ChartDataset[];
    modes: ('pct' | 'count')[];
    stacked?: boolean;
    horizontal?: boolean;
    bands?: { from: string; to: string; label: string }[];
    height?: number;
}

export interface TableData {
    caption?: string;
    columns: string[];
    rows: (string | number)[][];
    /** Optional colour per cell: tones[column index][row index]. Overrides the colour from a leading sign. */
    tones?: Record<number, ('pos' | 'neg' | null)[]>;
}

/** One row per month, one column per series. Newest month first. */
export function seriesTable(
    months: string[],
    series: { label: string; values: (number | null)[] }[],
    format: (v: number | null) => string,
    caption?: string
): TableData {
    return {
        caption,
        columns: ['Month', ...series.map((s) => s.label)],
        rows: months.map((m, i) => [m, ...series.map((s) => format(s.values[i] ?? null))]).reverse()
    };
}
