import type { APIRoute } from 'astro';
import wpData from '../../data/cms-market-share/wordpress.json';
import { fmtInt, fmtPct, monthLabel, pct } from '../../utils/cms-report';

export const GET: APIRoute = async () => {
    const li = wpData.months.length - 1;
    const wordpress = wpData.wordpress[li]!;
    const wordpressNew = wpData.wordpressNew[li];
    const groups = wpData.groups as Record<string, { none: number[]; items: { name: string; sites: number[]; newSites: (number | null)[] }[] }>;
    const table = (kind: string, noun: string) =>
        [
            `| ${noun} | Sites | Share of WordPress sites | Share of new WordPress sites |`,
            '| --- | ---: | ---: | ---: |',
            ...groups[kind]!.items.map(
                (item) =>
                    `| ${item.name} | ${fmtInt(item.sites[li])} | ${fmtPct(pct(item.sites[li], wordpress))} | ${fmtPct(pct(item.newSites[li], wordpressNew))} |`
            )
        ].join('\n');

    const body = `---
title: WordPress ecosystem market share
description: Monthly usage of WordPress page builders, block libraries and SEO plugins, based on the HTTP Archive crawl.
canonical: https://joost.blog/cms-market-share/wordpress/
---

# WordPress ecosystem market share

Data month: ${monthLabel(wpData.latest)}. WordPress sites in the crawl: ${fmtInt(wordpress)}, out of ${fmtInt(wpData.totals[li])} sites. This page is part of the [CMS market share report](https://joost.blog/cms-market-share/). The full page at [joost.blog/cms-market-share/wordpress/](https://joost.blog/cms-market-share/wordpress/) has charts and tables for every month.

A site can use more than one of these and then counts for each. A new WordPress site is a WordPress site that was not in the crawl 12 months earlier.

## Page builders

${table('page builder', 'Page builder')}

## Block libraries

${table('block library', 'Block library')}

## SEO plugins

Tracking of All in One SEO did not work until July 2024. Its numbers before that month are too low.

${table('seo plugin', 'SEO plugin')}
`;

    return new Response(body, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Link: '<https://joost.blog/cms-market-share/wordpress/>; rel="canonical"'
        }
    });
};
