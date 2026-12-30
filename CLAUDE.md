# Repo notes

## Writing conventions

**Do not start a paragraph with a bold word as a pseudo-heading.** The `**Term.** Body sentence follows...` pattern (a bolded label followed by a sentence on the same line, used as an inline definition list) is not Joost's voice and breaks the reading rhythm. If you have 3+ parallel items that each warrant their own label, use real subheadings (`###` under an `##` section) so they show up in the TOC and structure-aware tooling. If you have a single short labelled item, integrate it into prose.

**Every post over 200 words gets `##` subheadings.** Break the body into scannable sections — no wall of unbroken paragraphs. Headings are short, pointed noun phrases in Joost's register (e.g. "Defaults are infrastructure", "One spoke of a bigger wheel"), not generic labels like "Introduction" or "Conclusion". Leave the opening lede/announcement un-headed; the first `##` comes after it. A ~550-word post wants roughly 4–6 headings.

## Frontmatter length limits

The Zod schema in [`src/content.config.ts`](src/content.config.ts) enforces hard caps on SEO fields. Builds fail if you exceed them — verify with `wc -c` before writing the file, not after.

- `seo.title` — 5 to 120 characters
- `seo.description` — 15 to 160 characters

These apply to the `blog`, `pages`, and `videos` collections. When drafting, count the description first; titles rarely run long, descriptions routinely do.

## Draft preview passwords

Draft posts can be gated with a per-post password so they're shareable without being public.

**How to set one on a post:**

Add two fields to the post's frontmatter:

```yaml
draft: true
password: some-secret-string
```

**How it works end-to-end:**

1. **`src/content.config.ts`** — blog collection schema allows optional `password: z.string().optional()` alongside `draft: z.boolean()`.
2. **`scripts/generate-draft-slugs.mjs`** — runs in the `build` npm script; scans every post and writes `public/_draft-slugs.json` mapping `slug → password` for any post with both `draft: true` and a `password` set.
3. **`functions/_middleware.js`** — a Cloudflare Pages Function that runs on every request. For slugs listed in `_draft-slugs.json`, it requires the correct password either via:
   - Query string: `?password=XXX` (sets a `draft_<slug>` cookie, 24h, then redirects to the clean URL).
   - Cookie from a previous submission.

   Without a valid password, it serves a minimal HTML form with a 401 status.

**Sharing a draft:**

Append `?password=XXX` to the URL once. The reader's browser stores the cookie for 24 hours, so they can navigate around without re-entering it.

**Notes:**

- Posts with `draft: true` but no `password` still build and are reachable by URL — they're just excluded from the sitemap, RSS feed, and listing pages (filter in `astro.config.mjs`). Unlisted, not locked. Add a `password:` only when you want the page gated.
- The cookie is scoped to the slug's path, so sharing one draft doesn't unlock another.
- The middleware returns a 404 for `/_draft-slugs.json` itself, because it holds the passwords, and normalizes paths before checking them, so an encoded URL can't skip the gate.
- Drafts are left out of the Pagefind site search index: `src/pages/[slug].astro` only sets `data-pagefind-body` on published posts.
- `_draft-slugs.json` is regenerated on every build, so the production mapping always matches what's currently in `draft+password` state.

## Package manager

CI installs with `pnpm install --frozen-lockfile`. Use `pnpm install` locally, not `npm install`. Running npm only updates `package-lock.json`, leaving `pnpm-lock.yaml` stale, and the next CI build fails with `ERR_PNPM_OUTDATED_LOCKFILE`. Both lockfiles are currently tracked; `pnpm-lock.yaml` is the authoritative one.

## Sitemap modification dates

Sitemap `lastmod` values come from `getContentLastmod` in `src/utils/sitemap.ts`, which checks the complete per-file history, including renames/copies, for editorial changes and combines it with verified original timestamps. A shallow checkout can make its oldest available commit appear to have changed every file, producing identical dates even when `git log` succeeds.

- Run `pnpm build`, which starts with `scripts/ensure-git-history.mjs` before Astro reads dates. Preserve this step when changing build commands or deployment settings; a direct `astro build` bypasses it.
- The preflight checks `git rev-parse --is-shallow-repository`, fetches `git fetch --unshallow origin` only for shallow checkouts, and fails the build if full history cannot be retrieved. Do not hide fetch failures or substitute the deployment time.
- When changing this logic, verify a depth-one checkout reproduces the issue, restoring history recovers per-file dates, a full checkout needs no fetch, and a failed fetch stops the build.
- Correctness means the last meaningful content update, not merely the last file commit. Audit bulk image, formatting, migration, and homepage-feature changes; inspect mixed commits per file so genuine article edits are retained. Diverse dates or agreement between two runs of the same helper do not prove correctness.
- Joost excludes bulk SEO-title/description and image-alt maintenance from article modification dates. For future batches, add the Git commit trailer `Sitemap-Maintenance: seo-image-descriptions` (retain it in the squash commit when merging). This ignores only SEO frontmatter and image descriptions in that revision; article titles, excerpts, prose, code, image sources, and links still count. Do not skip an entire mixed commit or ignore individual editorial metadata corrections. Audited historical batches are recorded in `SEO_MAINTENANCE_COMMITS`.
- Preserve original CMS modification timestamps, including timezone and precision, during migrations. Verified historical timestamps are in `src/data/imported-post-dates.json`; see `docs/sitemap-dates.md` for provenance. A publication date alone cannot establish an unknown modification time.
- For this blog, Joost explicitly approved using the saved publication date when no modification timestamp can be recovered, and **20:00 Europe/Amsterdam** when its time is missing. Honor summer/winter offsets, prefer an original publication time when available, and retain `publication-fallback` / `assumedTime` provenance. Never describe assumed times as recovered exact modification times.
- Run `pnpm test:sitemap` after changing the resolver, then build and verify all live post entries against their audited sources. Do not restore a global per-URL `lastmod` fallback: it stamps unrelated pages with another article's date.
- Verify deployed child sitemaps as well as `sitemap-index.xml`: compare their URL/date pairs with a build using full history, including an older unchanged post and a recently edited post. Identical dates can be legitimate; investigate dates matching an unrelated deployment commit instead of requiring every URL to have a unique date.

## Publishing a new post

When taking a post out of draft, do all of these in the same change:

1. Remove `draft: true` from the frontmatter.
2. Remove the `password:` field too (it has no effect once `draft` is gone, but leaving it behind is misleading).
3. Update `publishDate` to today's date so the post lands at the top of the archive instead of wherever it was originally drafted.
4. Generate the OG image:

   ```sh
   pnpm generate:og --slug <slug>
   ```

   `scripts/check-src.mjs` runs in the `build` script and fails the build if `public/og/<slug>.webp` is missing for the latest published post. Commit the generated `.webp` alongside the post.

## Markdown alternates

`@jdevalk/astro-seo-graph` is configured with `markdownAlternate: true`, which auto-emits `<link rel="alternate" type="text/markdown">` on every built HTML page. At build-end the integration checks each alternate URL against the build output and warns if the corresponding `.md` file is missing.

When adding a new top-level page or content collection, also add a matching `.md` endpoint, otherwise the build will start warning about stripped markdown alternates. Patterns in use:

- **Content collections** — use `createMarkdownEndpoint` from the integration. See `src/pages/[slug].md.ts` (blog + pages), `src/pages/videos/[slug].md.ts`, `src/pages/code/[slug].md.ts`.
- **Listing or static pages** — hand-rolled `APIRoute` returning a markdown response. See `src/pages/blog.md.ts`, `src/pages/category/[slug].md.ts`, `src/pages/about-me.md.ts`.

A few routes are intentionally skipped (`404`, `admin/*`, `search`). Their warnings are expected and don't fail the build.

## Prettier

Format with `pnpm format`; `pnpm format:check` runs after the Git-history preflight in `pnpm build`, so unformatted code fails CI.

`.prettierignore` excludes two specific `.astro` files (`src/pages/[slug].astro`, `src/pages/videos/[slug].astro`) because `prettier-plugin-astro` 0.14.1 mis-parses their TypeScript frontmatter. Note the gitignore-style escaping (`\[slug\]`) — bracket characters need escaping or they're treated as a glob character class. If a new `.astro` route hits the same parser error, ignore it the same way until the upstream plugin is fixed.

## Traffic logging + dashboard

Two Analytics Engine datasets feed one dashboard at `/admin/stats` (Crawlers / Ask / MCP tabs):

- `agent_log` — every request from a known bot, written by `functions/_middleware.js`. Detection uses Cloudflare's `verifiedBot`, the `signature-agent` header, or a list of AI/LLM/search UA strings. All paths are logged, including static assets.
- `ask_log` — every `/ask` (REST and the web UI at `/ask-joost`) and `/mcp` call, written by `functions/_shared/ask-log.js`. A `surface` blob distinguishes `rest` from `mcp`.

The old `/admin/bots` URL 302s to `/admin/stats`. Authentication for everything under `/admin/*` (including `/admin/drafts` and `/admin/stats`) is handled by a Cloudflare Access policy on the zone — configured in the Cloudflare dashboard, not in code. The dashboard function assumes the caller is already authenticated.

### One-time setup in the Cloudflare dashboard

Pages → joost-blog → Settings → Functions:

1. Analytics Engine bindings — add **both** for **both** Preview and Production environments:
   - Variable `AGENT_LOG` → dataset `agent_log` (crawler hits).
   - Variable `ASK_LOG` → dataset `ask_log` (`/ask` and `/mcp` calls).
2. Environment variables / secrets (Settings → Environment variables):
   - `CF_ACCOUNT_ID` — Cloudflare account ID (plain var is fine).
   - `CF_ANALYTICS_TOKEN` — API token with permission **Account → Account Analytics → Read**. Mark as secret. Distinct from the build-time `CF_API_TOKEN` because this token only needs Analytics read.
3. Cloudflare Access policy covering `joost.blog/admin/*` (or the equivalent application in Zero Trust).

### Adding new bots to track

Edit the `BOT_UA_MATCHERS` array in `functions/_middleware.js`. Order matters — list more specific patterns first (e.g. `Applebot-Extended` before `Applebot`).

### `agent_log` data model

Each datapoint written by the middleware:

- `index1` — canonical bot identifier (signature-agent > matched UA name > `verified-other` > `unknown`)
- `blob1` — `signature-agent` header
- `blob2` — `'verified'` if `cf.verifiedBot` is true, else empty
- `blob3` — matched UA name from `BOT_UA_MATCHERS`
- `blob4` — request pathname
- `blob5` — full user-agent (truncated to 500 chars)
- `blob6` — referer
- `blob7` — country (`cf.country`)
- `blob8` — HTTP method

### `ask_log` data model

Each datapoint written by `logAsk()` in `functions/_shared/ask-log.js`:

- `index1` — action (REST mode like `list`/`stream`/`summarize`, or MCP tool name like `ask_joost`/`list_recent_content`, or MCP method like `initialize`)
- `blob1` — surface: `rest` or `mcp`
- `blob2` — action (duplicated from `index1` so it can be SELECTed alongside other blobs)
- `blob3` — raw query text (REST) or JSON-encoded arguments (MCP), captured **pre-sanitize** so jailbreak attempts and language-switch directives are visible in the dashboard. Truncated to 500 chars.
- `blob4` — MCP client name (`initialize`/`server/discover` calls; also on every row from MCP 2026-07-28+ clients, which send `clientInfo` in `_meta` on each request)
- `blob5` — MCP client version (same availability as `blob4`)
- `blob6` — MCP protocol version
- `blob7` — user-agent (truncated to 300 chars)
- `blob8` — country
- `blob9` — `'1'` if the call returned an error, else empty
- `blob10` — REST result count (string-encoded integer)
- `blob11` — referer
- `blob12` — REST `query_id` correlation id

To ad-hoc query the datasets:

```sh
curl "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/analytics_engine/sql" \
  -H "Authorization: Bearer $CF_ANALYTICS_TOKEN" \
  --data "SELECT index1 AS bot, SUM(_sample_interval) AS hits FROM agent_log WHERE timestamp > NOW() - INTERVAL '1' DAY GROUP BY bot ORDER BY hits DESC"

curl "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/analytics_engine/sql" \
  -H "Authorization: Bearer $CF_ANALYTICS_TOKEN" \
  --data "SELECT blob1 AS surface, blob2 AS action, SUM(_sample_interval) AS hits FROM ask_log WHERE timestamp > NOW() - INTERVAL '1' DAY GROUP BY surface, action ORDER BY hits DESC"
```

## Contact form email

`functions/api/contact.js` sends contact form submissions through the Cloudflare Email Service REST API (`POST /accounts/{account_id}/email/sending/send`). Pages Functions do not support the `send_email` binding, so the function authenticates with an API token instead.

- The sender is `contact@forms.joost.blog`. `forms.joost.blog` is onboarded as an Email Sending subdomain, which only adds DNS records under that subdomain (`cf-bounce` MX/SPF, DKIM, DMARC). The apex keeps its Google Workspace MX, SPF and DMARC records; do not enable Email Routing on the apex, because that requires replacing the MX records.
- The recipient must be a verified destination address in the account (Email Service → Email Routing → Destination Addresses). Sends to verified destination addresses are free and do not count toward the sending quota.
- The visitor's address goes in `reply_to`, never in `from` or `to`.
- The API returns HTTP 200 with `success: true` even when the recipient bounces, so the function also checks `result.delivered` / `result.queued`.
- Spam protection is a honeypot field, a three-second timestamp check and Cloudflare Turnstile. `src/components/TurnstileWidget.astro` renders the widget in both contact forms (`src/pages/contact-me.astro` and `src/components/ContactForm.astro`); the function verifies the `cf-turnstile-response` token against `siteverify` before sending. The widget is the existing "joost.blog" Turnstile widget, which only allows `joost.blog`, so the component uses Cloudflare's always-pass test site key in development. `astro dev` does not run Pages Functions, so the endpoint itself is only testable with `wrangler pages dev` or after a deploy.

Environment variables on the Pages project (Production):

- `CF_ACCOUNT_ID` — shared with the stats dashboard.
- `CF_EMAIL_TOKEN` — secret; user API token "joost.blog contact form (Email Sending)" with only **Account → Email Sending → Write** on this account.
- `CONTACT_FROM_EMAIL` — `contact@forms.joost.blog`.
- `RECIPIENT_EMAIL` — the verified destination address.
- `TURNSTILE_SECRET_KEY` — secret; the secret key of the "joost.blog" Turnstile widget.

## Cloudflare credentials

Scripts that hit Cloudflare's API (`generate-nlweb-index.mjs`, `generate-featured-images.mjs`) read `CF_ACCOUNT_ID` and `CF_API_TOKEN` from `.env`. The npm scripts pass `--env-file-if-exists=.env` to Node so nothing needs manual loading.

`.env` is gitignored. `.env.example` shows the expected keys.
