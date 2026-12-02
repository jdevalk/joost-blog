# joost.blog

Source code for [joost.blog](https://joost.blog), the personal blog of Joost de Valk — internet entrepreneur, founder of Yoast, and investor at Emilia Capital.

Built with [Astro](https://astro.build/) and deployed on [Cloudflare Pages](https://pages.cloudflare.com/).

## Features

- Static site generation with Astro
- Blog with categories, featured posts, and RSS feed
- Video content pages
- Full-text search powered by [Pagefind](https://pagefind.app/) (search modal with Cmd/Ctrl+K)
- Yoast-style Schema.org structured data (JSON-LD graph)
- Auto-generated OG images with [Satori](https://github.com/vercel/satori)
- Dark mode support
- Giscus comments
- Staging environment detection with noindex protection

## Development

| Command             | Action                                       |
| :------------------ | :------------------------------------------- |
| `npm install`       | Install dependencies                         |
| `npm run dev`       | Start local dev server at `localhost:4321`    |
| `npm run build`     | Build production site to `./dist/`           |
| `npm run preview`   | Preview build locally before deploying       |

## CMS market share report

The report at `/cms-market-share/` and `/cms-market-share/wordpress/` reads only the JSON files in `src/data/cms-market-share/`. One script fills them from the HTTP Archive in BigQuery.

### Refresh once a month

The HTTP Archive finishes a crawl a few weeks after the 1st of the month. Then run:

```sh
pnpm cms:refresh
```

This does four things:

1. Loads the latest crawl into the per-site table `cms_market_share.sites` (one row per site, with its platform). This is the only step that reads `httparchive.crawl.pages`.
2. Rebuilds the aggregate tables for that month.
3. Rebuilds "stayed, switched, no longer in the data" for the crawl 12 months earlier, because that is only known a year later. The tables and JSON call the last group `gone`.
4. Rewrites the JSON files.

Commit the changed JSON files and deploy. Every step deletes the rows of its month before it inserts them, so running the script twice for the same month gives the same result.

A normal monthly run scans about 10 GB (the dry run reports about 35 GB, because it does not count clustering).

### Options

| Command                                    | Action                                                       |
| :----------------------------------------- | :----------------------------------------------------------- |
| `pnpm cms:refresh --dry-run`               | Print what each query would scan. Changes nothing.           |
| `pnpm cms:refresh --month 2026-10`         | Load one crawl again.                                        |
| `pnpm cms:refresh --from 2018-10`          | Backfill every crawl from that month on.                     |
| `pnpm cms:refresh --skip-sites --from ...` | Rebuild the aggregates without reading the HTTP Archive.     |
| `pnpm cms:refresh --export-only`           | Only rewrite the JSON files.                                 |
| `pnpm cms:refresh --only 06 --skip-sites --from ...` | Run one query file, chosen by the start of its name. |
| `pnpm cms:refresh --force`                 | Load the latest crawl even when it looks unfinished.         |

The script stops when a single query would scan more than 200 GB. Pass `--allow-large` to run it anyway.

### Requirements

- The `gcloud` CLI, logged in with `gcloud auth application-default login`. The script also accepts a token in `BQ_ACCESS_TOKEN`.
- A Google Cloud project with billing enabled. The default is `linkding-418713`, dataset `cms_market_share`. Change them with `CMS_BQ_PROJECT` and `CMS_BQ_DATASET`.

### Files

- `data/cms-market-share/sql/`: the queries. The report links to them.
- `scripts/cms-market-share/refresh.mjs`: runs the queries. `export.mjs` writes the JSON. `bq.mjs` is a small BigQuery client.
- `src/pages/cms-market-share/`: the two pages, the markdown version of the sub-page, and `queries/[file].sql.ts`, which publishes the SQL files at `/cms-market-share/queries/` (the repository is private, so the report links there).
- `src/components/cms/`: the shared page shell, chart and table.

Changing which technologies count as a CMS, or the lists of WordPress plugins, means editing `01_sites.sql` and running the backfill again.

## Credits

Originally based on the [Ovidius](https://github.com/JustGoodUI/ovidius-astro-theme) Astro theme by [Just Good UI](https://justgoodui.com/).

## License

Licensed under the [GPL-3.0](LICENSE) license.
