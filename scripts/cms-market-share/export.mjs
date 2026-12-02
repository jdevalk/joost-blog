// Reads the aggregate tables and writes the JSON files the report pages use.
// The pages read only these files. All values are site counts; the pages work out the shares.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gb, query } from './bq.mjs';

// Time series on the pages start here.
const START = '2019-10-01';
const NO_CMS = 'No CMS';
const RANK_BUCKETS = [1000, 10000, 100000, 1000000];

const month = (date) => date.slice(0, 7);
function addMonths(date, n) {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 10);
}

/** Turns rows of { date, [key], [value] } into { name: [value per date] }. */
function series(rows, dates, key, value) {
    const index = new Map(dates.map((d, i) => [d, i]));
    const out = new Map();
    for (const row of rows) {
        const i = index.get(row.date);
        if (i === undefined) continue;
        if (!out.has(row[key])) out.set(row[key], new Array(dates.length).fill(0));
        out.get(row[key])[i] += row[value] ?? 0;
    }
    return out;
}

const last = (arr) => arr[arr.length - 1];
function top(map, n, exclude = []) {
    return [...map.entries()]
        .filter(([name]) => !exclude.includes(name))
        .sort((a, b) => last(b[1]) - last(a[1]))
        .slice(0, n);
}

export async function exportJson(root) {
    const dir = join(root, 'src', 'data', 'cms-market-share');
    mkdirSync(dir, { recursive: true });
    let billed = 0;
    const q = async (sql) => {
        const r = await query(sql);
        billed += r.bytesBilled;
        return r.rows;
    };
    const write = (file, data) => writeFileSync(join(dir, file), `${JSON.stringify(data, null, 1)}\n`);
    const generated = new Date().toISOString().slice(0, 10);

    // ---- Platforms -------------------------------------------------------
    const platformRows = await q(
        `SELECT CAST(date AS STRING) AS date, platform, SUM(sites) AS sites, SUM(new_sites) AS new_sites FROM platform_monthly WHERE date >= '${START}' GROUP BY date, platform`
    );
    const dates = [...new Set(platformRows.map((r) => r.date))].sort();
    const latest = last(dates);
    const months = dates.map(month);
    const sites = series(platformRows, dates, 'platform', 'sites');
    const newSites = series(platformRows, dates, 'platform', 'new_sites');
    const hasNew = dates.map((d) => platformRows.some((r) => r.date === d && r.new_sites !== null));
    const sum = (map) => dates.map((_, i) => [...map.values()].reduce((s, arr) => s + arr[i], 0));
    const maskNew = (arr) => arr.map((v, i) => (hasNew[i] ? v : null));
    const totalSites = sum(sites);
    const totalNew = maskNew(sum(newSites));
    const names = top(sites, 26).map(([name]) => name);
    if (!names.includes(NO_CMS)) names.push(NO_CMS);
    const cmsNames = [...sites.keys()].filter((n) => n !== NO_CMS);
    write('platforms.json', {
        generated,
        latest: month(latest),
        months,
        totals: { sites: totalSites, newSites: totalNew },
        anyCms: {
            sites: dates.map((_, i) => cmsNames.reduce((s, n) => s + sites.get(n)[i], 0)),
            newSites: maskNew(dates.map((_, i) => cmsNames.reduce((s, n) => s + newSites.get(n)[i], 0)))
        },
        platformCount: cmsNames.filter((n) => last(sites.get(n)) > 0).length,
        platforms: names.map((name) => ({ name, sites: sites.get(name), newSites: maskNew(newSites.get(name)) }))
    });

    // ---- By site size (latest crawl) -------------------------------------
    const rankRows = await q(`SELECT platform, \`rank\`, SUM(sites) AS sites FROM platform_monthly WHERE date = '${latest}' GROUP BY platform, \`rank\``);
    const rankNames = names.filter((n) => n !== NO_CMS).slice(0, 10);
    rankNames.push(NO_CMS);
    const inBucket = (name, max) => rankRows.filter((r) => (name === null || r.platform === name) && (max === null || (r.rank !== null && r.rank <= max))).reduce((s, r) => s + r.sites, 0);
    write('rank.json', {
        generated,
        month: month(latest),
        buckets: [...RANK_BUCKETS, null],
        totals: [...RANK_BUCKETS, null].map((b) => inBucket(null, b)),
        platforms: rankNames.map((name) => ({ name, sites: [...RANK_BUCKETS, null].map((b) => inBucket(name, b)) }))
    });

    // ---- Where sites go (latest pair of crawls 12 months apart) ----------
    const flowDates = (await q(`SELECT DISTINCT CAST(date AS STRING) AS date FROM flows WHERE date >= '${addMonths(START, -12)}' ORDER BY date`)).map((r) => r.date);
    const flowFrom = last(flowDates);
    const flowRows = await q(`SELECT from_platform, to_platform, sites FROM flows WHERE date = '${flowFrom}'`);
    const startOf = new Map();
    for (const r of flowRows) startOf.set(r.from_platform, (startOf.get(r.from_platform) || 0) + r.sites);
    const flowNames = [...startOf.entries()]
        .filter(([n]) => n !== NO_CMS)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([n]) => n);
    flowNames.push(NO_CMS);
    const cell = (from, to) => flowRows.filter((r) => r.from_platform === from && r.to_platform === to).reduce((s, r) => s + r.sites, 0);
    const matrixNames = [...flowNames.slice(0, 5), NO_CMS];
    write('flows.json', {
        generated,
        from: month(flowFrom),
        to: month(addMonths(flowFrom, 12)),
        platforms: flowNames.map((name) => {
            const start = startOf.get(name) || 0;
            const stayed = cell(name, name);
            const gone = cell(name, 'Gone');
            const toNoCms = name === NO_CMS ? 0 : cell(name, NO_CMS);
            const switched = start - stayed - gone;
            return { name, start, stayed, switched, gone, toNoCms, toOtherCms: switched - toNoCms };
        }),
        // The largest moves between two different platforms.
        moves: flowRows
            .filter((r) => r.from_platform !== r.to_platform && r.to_platform !== 'Gone')
            .sort((a, b) => b.sites - a.sites)
            .slice(0, 20)
            .map((r) => ({ from: r.from_platform, to: r.to_platform, sites: r.sites, fromStart: startOf.get(r.from_platform) })),
        matrix: {
            names: matrixNames,
            // rows: from. columns: the same names, then "Other CMS", then "Gone".
            rows: matrixNames.map((from) => {
                const row = matrixNames.map((to) => cell(from, to));
                const gone = cell(from, 'Gone');
                return [...row, (startOf.get(from) || 0) - gone - row.reduce((s, v) => s + v, 0), gone];
            })
        }
    });

    // ---- Inside "no CMS" -------------------------------------------------
    const noCmsRows = await q(`SELECT CAST(date AS STRING) AS date, name, kind, sites FROM no_cms_new WHERE date >= '${START}'`);
    const noCmsDates = [...new Set(noCmsRows.map((r) => r.date))].sort();
    const noCms = series(noCmsRows, noCmsDates, 'name', 'sites');
    // The type of a technology can change over the years. Use the one of the latest crawl.
    const kinds = new Map(noCmsRows.filter((r) => r.date === last(noCmsDates)).map((r) => [r.name, r.kind]));
    write('no-cms.json', {
        generated,
        latest: month(last(noCmsDates)),
        months: noCmsDates.map(month),
        total: noCms.get('(all new sites without a CMS)'),
        none: noCms.get('(none of these)'),
        items: top(noCms, 20, ['(all new sites without a CMS)', '(none of these)']).map(([name, counts]) => ({ name, kind: kinds.get(name), sites: counts })),
        // Site builders are much smaller than frameworks, so they get their own list.
        siteBuilders: top(
            new Map([...noCms.entries()].filter(([name]) => kinds.get(name) === 'site builder')),
            10
        ).map(([name, counts]) => ({ name, kind: 'site builder', sites: counts }))
    });

    // ---- eCommerce -------------------------------------------------------
    const shopRows = await q(`SELECT CAST(date AS STRING) AS date, ecommerce, sites, new_sites FROM ecommerce_monthly WHERE date >= '${START}'`);
    const shops = series(shopRows, dates, 'ecommerce', 'sites');
    // New sites: sites that were not in the crawl 12 months earlier.
    const shopsNew = series(shopRows, dates, 'ecommerce', 'new_sites');
    write('ecommerce.json', {
        generated,
        latest: month(latest),
        months,
        totals: totalSites,
        totalsNew: totalNew,
        notEcommerce: shops.get('Not eCommerce'),
        notEcommerceNew: maskNew(shopsNew.get('Not eCommerce')),
        systems: top(shops, 20, ['Not eCommerce']).map(([name, counts]) => ({ name, sites: counts, newSites: maskNew(shopsNew.get(name)) }))
    });

    // ---- WordPress ecosystem ---------------------------------------------
    const wpRows = await q(`SELECT CAST(date AS STRING) AS date, name, kind, sites, new_sites FROM wordpress_monthly WHERE date >= '${START}'`);
    const groups = {};
    for (const kind of ['page builder', 'block library', 'seo plugin']) {
        const map = series(
            wpRows.filter((r) => r.kind === kind),
            dates,
            'name',
            'sites'
        );
        // New sites: WordPress sites that were not in the crawl 12 months earlier.
        const newMap = series(
            wpRows.filter((r) => r.kind === kind),
            dates,
            'name',
            'new_sites'
        );
        const none = `(no ${kind})`;
        groups[kind] = {
            none: map.get(none),
            noneNew: maskNew(newMap.get(none)),
            items: top(map, 10, [none]).map(([name, counts]) => ({ name, sites: counts, newSites: maskNew(newMap.get(name)) }))
        };
    }
    write('wordpress.json', {
        generated,
        latest: month(latest),
        months,
        totals: totalSites,
        wordpress: sites.get('WordPress'),
        wordpressNew: maskNew(newSites.get('WordPress')),
        groups
    });

    console.log(`JSON written to src/data/cms-market-share (queries billed ${gb(billed)})`);
}
