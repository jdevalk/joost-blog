// Minimal BigQuery REST client for the CMS market share pipeline.
// Auth: BQ_ACCESS_TOKEN, else `gcloud auth application-default print-access-token`,
// else `gcloud auth print-access-token`.
import { execFileSync } from 'node:child_process';

export const PROJECT = process.env.CMS_BQ_PROJECT || 'linkding-418713';
export const DATASET = process.env.CMS_BQ_DATASET || 'cms_market_share';
const API = `https://bigquery.googleapis.com/bigquery/v2/projects/${PROJECT}`;

let cachedToken = null;
function token() {
    if (process.env.BQ_ACCESS_TOKEN) return process.env.BQ_ACCESS_TOKEN;
    if (cachedToken && Date.now() - cachedToken.at < 20 * 60 * 1000) return cachedToken.value;
    const attempts = [
        ['auth', 'application-default', 'print-access-token'],
        ['auth', 'print-access-token']
    ];
    for (const args of attempts) {
        try {
            const value = execFileSync('gcloud', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
            if (value) {
                cachedToken = { value, at: Date.now() };
                return value;
            }
        } catch {
            // try the next one
        }
    }
    throw new Error('No Google credentials. Run `gcloud auth application-default login` or set BQ_ACCESS_TOKEN.');
}

async function api(path, options = {}) {
    for (let attempt = 0; ; attempt++) {
        const res = await fetch(`${API}${path}`, {
            ...options,
            headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT, ...(options.headers || {}) }
        });
        if (res.ok) return res.json();
        const text = await res.text();
        if ((res.status >= 500 || res.status === 429) && attempt < 5) {
            await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
            continue;
        }
        throw new Error(`BigQuery API ${res.status}: ${text.slice(0, 2000)}`);
    }
}

export function gb(bytes) {
    return `${(Number(bytes) / 1e9).toFixed(1)} GB`;
}

function configuration(sql, params, dryRun) {
    const queryParameters = Object.entries(params).map(([name, value]) => ({
        name,
        parameterType: { type: /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? 'DATE' : typeof value === 'number' ? 'INT64' : 'STRING' },
        parameterValue: { value: String(value) }
    }));
    return {
        dryRun,
        labels: { pipeline: 'cms-market-share' },
        query: { query: sql, useLegacySql: false, parameterMode: 'NAMED', queryParameters, defaultDataset: { projectId: PROJECT, datasetId: DATASET } }
    };
}

/** Returns the bytes a query would scan (upper bound, before cluster pruning). */
export async function dryRun(sql, params = {}) {
    const job = await api('/jobs', { method: 'POST', body: JSON.stringify({ configuration: configuration(sql, params, true) }) });
    return Number(job.statistics.totalBytesProcessed);
}

function parseValue(field, v) {
    if (v === null || v === undefined) return null;
    if (field.mode === 'REPEATED') return v.map((x) => parseValue({ ...field, mode: 'NULLABLE' }, x.v));
    if (field.type === 'RECORD' || field.type === 'STRUCT') return Object.fromEntries(field.fields.map((f, i) => [f.name, parseValue(f, v.f[i].v)]));
    if (['INTEGER', 'INT64', 'FLOAT', 'FLOAT64', 'NUMERIC'].includes(field.type)) return Number(v);
    if (['BOOLEAN', 'BOOL'].includes(field.type)) return v === 'true';
    return v;
}

/** Runs a query (or script). Returns { rows, bytesBilled, bytesProcessed }. */
// Two writes to the same table can collide when they run at the same time. BigQuery then asks to try again.
export async function query(sql, params = {}, attempt = 1) {
    try {
        return await queryOnce(sql, params);
    } catch (err) {
        if (attempt >= 5 || !/Could not serialize access/.test(err.message)) throw err;
        await new Promise((r) => setTimeout(r, 2000 * attempt));
        return query(sql, params, attempt + 1);
    }
}

async function queryOnce(sql, params = {}) {
    const job = await api('/jobs', { method: 'POST', body: JSON.stringify({ configuration: configuration(sql, params, false) }) });
    const { jobId, location } = job.jobReference;
    let status = job;
    while (status.status.state !== 'DONE') {
        await new Promise((r) => setTimeout(r, 3000));
        status = await api(`/jobs/${jobId}?location=${location}`);
    }
    if (status.status.errorResult) throw new Error(`Query failed: ${JSON.stringify(status.status.errors || status.status.errorResult).slice(0, 3000)}`);
    const stats = status.statistics;
    const out = { rows: [], bytesBilled: Number(stats.query?.totalBytesBilled || 0), bytesProcessed: Number(stats.totalBytesProcessed || 0) };
    if (stats.query?.statementType && stats.query.statementType !== 'SELECT') return out;
    let pageToken;
    do {
        const page = await api(`/queries/${jobId}?location=${location}&maxResults=50000${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`);
        const fields = page.schema?.fields || [];
        for (const row of page.rows || []) out.rows.push(Object.fromEntries(fields.map((f, i) => [f.name, parseValue(f, row.f[i].v)])));
        pageToken = page.pageToken;
    } while (pageToken);
    return out;
}

// CLI: node scripts/cms-market-share/bq.mjs [--dry] file.sql [name=value ...]
if (import.meta.url === `file://${process.argv[1]}`) {
    const { readFileSync } = await import('node:fs');
    const args = process.argv.slice(2);
    const dry = args[0] === '--dry' && args.shift();
    const sql = readFileSync(args[0], 'utf8');
    const params = Object.fromEntries(args.slice(1).map((a) => a.split('=')));
    if (dry) {
        console.log(`Dry run: ${gb(await dryRun(sql, params))}`);
    } else {
        const r = await query(sql, params);
        console.error(`Billed ${gb(r.bytesBilled)}, ${r.rows.length} rows`);
        console.log(JSON.stringify(r.rows));
    }
}
