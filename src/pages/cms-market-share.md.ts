import type { APIRoute } from 'astro';
import platformData from '../data/cms-market-share/platforms.json';
import flowData from '../data/cms-market-share/flows.json';
import shopData from '../data/cms-market-share/ecommerce.json';
import { NO_CMS, fmtInt, fmtPct, fmtPoints, label, monthLabel, pct } from '../utils/cms-report';

type Series = (number | null)[];

export const GET: APIRoute = async () => {
    const months: string[] = platformData.months;
    const totals: Series = platformData.totals.sites;
    const totalNew: Series = platformData.totals.newSites;
    const li = months.length - 1;
    const latest = months[li]!;
    const yi = months.indexOf(`${Number(latest.slice(0, 4)) - 1}${latest.slice(4)}`);
    const at = (values: Series, i: number) => (i < 0 ? null : (values[i] ?? null));
    const share = (values: Series, i: number) => pct(at(values, i), at(totals, i));
    const diff = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);

    const platforms = platformData.platforms as { name: string; sites: Series; newSites: Series }[];
    const rows = [...platforms.filter((p) => p.name !== NO_CMS).slice(0, 20), platforms.find((p) => p.name === NO_CMS)!].map(
        (p) =>
            `| ${label(p.name)} | ${fmtInt(at(p.sites, li))} | ${fmtPct(share(p.sites, li))} | ${fmtPoints(diff(share(p.sites, li), share(p.sites, yi)))} | ${fmtPct(pct(at(p.newSites, li), at(totalNew, li)))} |`
    );
    const flows = flowData.platforms.map(
        (f) =>
            `| ${label(f.name)} | ${fmtInt(f.start)} | ${fmtPct(pct(f.stayed, f.start))} | ${fmtPct(pct(f.switched, f.start))} | ${fmtPct(pct(f.gone, f.start))} |`
    );
    const shops = (shopData.systems as { name: string; sites: Series; newSites: Series }[])
        .slice(0, 10)
        .map(
            (s) =>
                `| ${s.name} | ${fmtInt(at(s.sites, li))} | ${fmtPct(share(s.sites, li))} | ${fmtPoints(diff(share(s.sites, li), share(s.sites, yi)))} | ${fmtPct(pct(at(s.newSites, li), at(totalNew, li)))} |`
        );

    const body = `---
title: CMS market share
description: Monthly CMS market share from the HTTP Archive: share of all sites and of new sites for WordPress, Shopify, Wix and more.
canonical: https://joost.blog/cms-market-share/
---

# CMS market share

Data month: ${monthLabel(latest)}. Sites in the crawl: ${fmtInt(at(totals, li))}. New sites, not in the crawl 12 months earlier: ${fmtInt(at(totalNew, li))}. Source: the mobile crawl of the HTTP Archive, one root page per site.

The full report at [joost.blog/cms-market-share/](https://joost.blog/cms-market-share/) has charts and tables for every month since ${monthLabel(months[0]!)}. Numbers for WordPress page builders, block libraries and SEO plugins are at [joost.blog/cms-market-share/wordpress/](https://joost.blog/cms-market-share/wordpress/).

## Platforms

Shares are a percentage of all sites. A new site is a site that was not in the crawl 12 months earlier.

| Platform | Sites | Share of all sites | Change in a year (points) | Share of new sites |
| --- | ---: | ---: | ---: | ---: |
${rows.join('\n')}

## Where sites go

Sites in the ${monthLabel(flowData.from)} crawl, and where they were in ${monthLabel(flowData.to)}. "No longer in the data" does not mean the site is offline. A site drops out of the data when it has too few visitors for the Chrome UX Report, when it moves to a new address, when the crawl failed for it, or when it was taken down. The data cannot tell these apart.

| Platform | Sites | Stayed | Switched | No longer in the data |
| --- | ---: | ---: | ---: | ---: |
${flows.join('\n')}

## eCommerce

| eCommerce system | Sites | Share of all sites | Change in a year (points) | Share of new sites |
| --- | ---: | ---: | ---: | ---: |
${shops.join('\n')}

## Method

- A CMS is a technology in the CMS category of the HTTP Archive. Each site counts for one platform.
- New: in this crawl, not in the crawl exactly 12 months earlier. No longer in the data: not in the crawl exactly 12 months later. Switched: in both crawls, on a different platform.
- A site that changes its address (http to https, www) counts as one site that is no longer in the data plus one new site.
- The crawl grew a lot in 2019 and 2022. Most new sites in those years were added to the crawl.
- The queries are linked from the method section of [the report](https://joost.blog/cms-market-share/#method). The first one is [01_sites.sql](https://joost.blog/cms-market-share/queries/01_sites.sql).
`;

    return new Response(body, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Link: '<https://joost.blog/cms-market-share/>; rel="canonical"'
        }
    });
};
