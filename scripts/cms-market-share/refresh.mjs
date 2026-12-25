#!/usr/bin/env node
// Monthly refresh for the CMS market share report.
//
//   node scripts/cms-market-share/refresh.mjs                 latest crawl
//   node scripts/cms-market-share/refresh.mjs --month 2026-10 one crawl
//   node scripts/cms-market-share/refresh.mjs --from 2018-10  backfill up to the latest crawl
//   node scripts/cms-market-share/refresh.mjs --dry-run       only print what each query would scan
//   node scripts/cms-market-share/refresh.mjs --export-only   only rewrite the JSON files
//   node scripts/cms-market-share/refresh.mjs --skip-sites    rebuild aggregates from the per-site table
//   node scripts/cms-market-share/refresh.mjs --only 06       run one query file (by the start of its name)
//   node scripts/cms-market-share/refresh.mjs --if-new        for a scheduled run: do nothing unless a new, finished crawl is waiting
//
// Every step deletes the rows for its month and inserts them again, so running
// it twice for the same month gives the same result.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATASET, dryRun, gb, query } from './bq.mjs';
import { exportJson } from './export.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SQL_DIR = join(ROOT, 'data', 'cms-market-share', 'sql');
// A single statement may not scan more than this without --allow-large.
const MAX_BYTES = 200e9;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : null);
const DRY = flag('dry-run');
// --only 06 runs just the queries whose file name starts with 06 (plus the setup).
const ONLY = option('only');
const CONCURRENCY = Number(option('concurrency') || 4);

const toDate = (month) => (month.length === 7 ? `${month}-01` : month);
function addMonths(date, n) {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 10);
}

function statements(file) {
    let sql = readFileSync(join(SQL_DIR, file), 'utf8');
    if (DATASET !== 'cms_market_share')
        sql = sql
            .replaceAll('SCHEMA IF NOT EXISTS cms_market_share', `SCHEMA IF NOT EXISTS ${DATASET}`)
            .replaceAll('ALTER SCHEMA cms_market_share', `ALTER SCHEMA ${DATASET}`);
    return sql
        .split(/;\s*(?:\n|$)/)
        .map((s) => s.trim())
        .filter((s) => s.replace(/^--.*$/gm, '').trim().length > 0);
}

const scanned = [];
async function run(file, date) {
    if (ONLY && file !== '00_setup.sql' && !file.startsWith(ONLY)) return;
    let estimate = 0;
    let billed = 0;
    for (const sql of statements(file)) {
        const params = sql.includes('@date') ? { date } : {};
        const isDdl = /^\s*(--.*\n\s*)*(CREATE|ALTER) /i.test(sql);
        // DDL can't be dry-run before the dataset exists, and scans nothing.
        const bytes = isDdl ? 0 : await dryRun(sql, params);
        estimate += bytes;
        if (bytes > MAX_BYTES && !flag('allow-large')) {
            throw new Error(`${file} for ${date} would scan ${gb(bytes)}, above the ${gb(MAX_BYTES)} limit. Pass --allow-large to run it anyway.`);
        }
        if (!DRY) billed += (await query(sql, params)).bytesBilled;
    }
    scanned.push({ file, date: date || '', estimate, billed });
    console.log(`  ${file}${date ? ` ${date}` : ''}: dry run ${gb(estimate)}${DRY ? '' : `, billed ${gb(billed)}`}`);
}

async function pool(items, worker) {
    const queue = [...items];
    await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
            while (queue.length) await worker(queue.shift());
        })
    );
}

/** Crawl dates (the 1st of a month) in the HTTP Archive, with row counts. Reads table metadata only. */
async function crawls() {
    const { rows } = await query(
        "SELECT partition_id, total_rows FROM `httparchive.crawl.INFORMATION_SCHEMA.PARTITIONS` WHERE table_name = 'pages' AND partition_id LIKE '%01' AND partition_id >= '20180901' ORDER BY partition_id"
    );
    return rows.map((r) => ({ date: `${r.partition_id.slice(0, 4)}-${r.partition_id.slice(4, 6)}-01`, rows: r.total_rows }));
}

async function loadedMonths() {
    const { rows } = await query(
        `SELECT partition_id FROM \`${DATASET}.INFORMATION_SCHEMA.PARTITIONS\` WHERE table_name = 'sites' AND total_rows > 0 AND partition_id != '__NULL__' ORDER BY partition_id`
    );
    return rows.map((r) => `${r.partition_id.slice(0, 4)}-${r.partition_id.slice(4, 6)}-${r.partition_id.slice(6, 8)}`);
}

// A scheduled run remembers the size of the latest crawl here, to see when it stops growing.
const STATE_FILE = join(homedir(), '.cache', 'cms-market-share', 'latest-crawl.json');
const STABLE_MS = 20 * 60 * 60 * 1000;

/** True when the latest crawl has had the same number of rows for at least 20 hours. */
function crawlIsStable(latest) {
    let seen = null;
    try {
        seen = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    } catch {
        // First run, or an unreadable file: start counting from now.
    }
    if (seen && seen.date === latest.date && seen.rows === latest.rows) return Date.now() - seen.since >= STABLE_MS;
    mkdirSync(dirname(STATE_FILE), { recursive: true });
    writeFileSync(STATE_FILE, `${JSON.stringify({ date: latest.date, rows: latest.rows, since: Date.now() })}\n`);
    return false;
}

async function main() {
    if (flag('export-only')) {
        await exportJson(ROOT);
        return;
    }

    console.log('Setup');
    if (!DRY) await run('00_setup.sql');

    const available = await crawls();
    const latest = available[available.length - 1];
    let months;
    if (option('month')) {
        months = [toDate(option('month'))];
    } else if (option('from')) {
        const from = toDate(option('from'));
        const to = option('to') ? toDate(option('to')) : latest.date;
        months = available.map((c) => c.date).filter((d) => d >= from && d <= to);
    } else {
        // The HTTP Archive fills a crawl over several weeks. Do not load a crawl that is still much smaller than the one before it.
        const before = available[available.length - 2];
        if (flag('if-new')) {
            if ((await loadedMonths()).includes(latest.date)) {
                // Loaded, but an earlier run may have stopped before the JSON files were kept.
                const exported = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'cms-market-share', 'platforms.json'), 'utf8')).latest;
                if (exported === latest.date.slice(0, 7)) {
                    console.log(`Nothing to do: the ${latest.date} crawl is already loaded.`);
                } else {
                    console.log(`The ${latest.date} crawl is loaded, but the JSON files are from ${exported}. Writing them again.`);
                    await exportJson(ROOT);
                }
                return;
            }
            if (latest.rows < before.rows * 0.8) {
                console.log(`Not yet: the ${latest.date} crawl has ${latest.rows} rows, the one before has ${before.rows}.`);
                return;
            }
            if (!crawlIsStable(latest)) {
                console.log(`Not yet: the ${latest.date} crawl has ${latest.rows} rows. Waiting until that number has not changed for 20 hours.`);
                return;
            }
        }
        if (latest.rows < before.rows * 0.8 && !flag('force')) {
            throw new Error(
                `The ${latest.date} crawl has ${latest.rows} rows, the one before has ${before.rows}. It looks unfinished. Pass --force to load it anyway.`
            );
        }
        months = [latest.date];
    }
    const known = new Set(available.map((c) => c.date));
    for (const m of months) if (!known.has(m)) throw new Error(`There is no crawl dated ${m} in httparchive.crawl.pages.`);
    console.log(`Months: ${months[0]}${months.length > 1 ? ` to ${months[months.length - 1]} (${months.length})` : ''}`);

    if (!flag('skip-sites')) {
        console.log('Per-site table');
        await pool(months, (m) => run('01_sites.sql', m));
    }

    // A month's "new sites" depend on the crawl 12 months earlier, and its
    // "gone" on the crawl 12 months later. So a newly loaded month also
    // changes the aggregates of its neighbours a year away.
    const loaded = new Set(DRY ? [...(await loadedMonths().catch(() => [])), ...months] : await loadedMonths());
    const forward = [...new Set([...months, ...months.map((m) => addMonths(m, 12))])].filter((m) => loaded.has(m)).sort();
    const flowMonths = [...new Set([...months, ...months.map((m) => addMonths(m, -12))])].filter((m) => loaded.has(m) && loaded.has(addMonths(m, 12))).sort();

    console.log('Aggregates');
    await pool(forward, async (m) => {
        await run('02_platforms.sql', m);
        if (loaded.has(addMonths(m, -12))) await run('04_no_cms.sql', m);
        await run('05_ecommerce.sql', m);
        await run('06_wordpress.sql', m);
    });
    await pool(flowMonths, (m) => run('03_flows.sql', m));

    const total = (key) => scanned.reduce((sum, s) => sum + s[key], 0);
    console.log(`Total: dry run ${gb(total('estimate'))}${DRY ? '' : `, billed ${gb(total('billed'))}`}`);

    if (!DRY) await exportJson(ROOT);
}

main().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
