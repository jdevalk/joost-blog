---
title: Only 22% of <em>new sites</em> run WordPress
seo:
  title: "Only 22% of new sites run WordPress, down from 31%"
  description: WordPress runs 31% of all sites, but only 22% of the sites that are new this year. How I calculate share of new sites, and what else it shows.
  pageType: article
publishDate: 2026-12-02T00:00:00.000Z
excerpt: >-
  Of the sites that are new this year, 22% run WordPress. A year ago it was 31%.
  Total market share hides that, because it mostly counts sites built years ago.
categories:
  - Research
---

Of all the sites that were new in the HTTP Archive this November, 22% run WordPress. A year ago that was 31%. More than six in ten new sites now have no CMS at all.

You will not find that in WordPress' market share. That number went from 35% to 31%, which is a big drop, but it hides how fast things are moving. Market share mostly counts sites that were built years ago. To see what people pick today, you have to look at new sites only.

I started looking at this because Rae Morey of The Repository asked me a question. She saw that WordPress lost a lot of sites in a year, while the number of sites without a CMS hardly changed. Are WordPress sites really moving to custom and AI-built sites, she asked, or are they just dropping out of the data? Both happen, but neither is the main story. WordPress sites do not drop out faster than other sites. The difference is in the new sites that replace them. Rae [wrote about it](https://www.therepository.email/more-than-six-in-10-new-websites-have-no-detectable-cms-as-wordpress-market-share-falls-to-38-2), based on the October crawl. This post uses November, so the numbers are a little different.

The share of new sites is now a number in my rebuilt [CMS market share report](/cms-market-share/), next to every platform. In this post I first explain how it is calculated and what it can and cannot tell you. Then I go through what it shows.

## Market share counts old decisions

When we say WordPress has 31% market share, we count every site that runs WordPress today. Most of those sites were built years ago. Somebody picked WordPress in 2017, the site still works, and it still counts.

That makes total market share slow. In the November 2026 crawl, two out of three sites were already there a year earlier. For WordPress it is three out of four. A platform can lose the fight for new sites for years before its total share shows it, because the sites it already has keep counting.

So total share answers the question "what is the web built on?" It does not answer "what do people pick today?" For that, you have to look at new sites only.

## How I calculate share of new

The data comes from the [HTTP Archive](https://httparchive.org/), which crawls millions of sites every month and detects the technology on each of them. I use the mobile crawl, and one home page per site.

The calculation has three steps:

1. Take all sites in a crawl, for example November 2026.
2. Remove every site that was also in the crawl exactly 12 months earlier. What is left is the new sites. In November 2026, that is 4,939,835 of 14,810,238 sites.
3. Count the platforms on those new sites only. A platform's share of new is its number of new sites, divided by all new sites.

In November 2026, WordPress ran on 31.21% of all sites, and on 21.93% of new sites.

A site that was in the crawl a year earlier on another platform is not new. If a site moved from Joomla to WordPress, it counts as a switch, not as a new WordPress site. The report shows those switches separately.

I compare with the crawl 12 months earlier, and not with the month before, for two reasons. A month is too short: sites drop in and out of a single crawl for all kinds of reasons. And comparing November with November takes the season out of the numbers.

## Why it moves sooner

Cars are a good comparison. In most countries, only a small part of the cars on the road is electric. But look at the cars sold this year, and the electric share is much bigger. The cars on the road are the result of many years of buying. The sales are what people choose now. Nobody doubts which of the two numbers tells you where the market is going.

Websites work the same way. Total share is the cars on the road. Share of new is this year's sales. And just like old cars get scrapped, sites go offline, lose their visitors or move to another platform.

The cars on the road change slowly, even when sales change a lot. The WordPress numbers show this well:

| November | Share of all sites | Share of new sites |
| --- | ---: | ---: |
| 2021 | 33.41% | 34.19% |
| 2022 | 35.22% | 35.65% |
| 2023 | 34.53% | 31.12% |
| 2024 | 35.28% | 31.95% |
| 2025 | 35.02% | 30.73% |
| 2026 | 31.21% | 21.93% |

Until 2022, WordPress took a bigger share of new sites than it had of all sites, and its total share grew. In 2023 that turned around. Total share stopped growing and peaked at 35.65% in May 2024. In the last year, the share of new sites fell by 8.8 points. Total share fell by 3.8 points.

Sales moved first, and they moved more than twice as far.

## A gap alone says little

It is tempting to read every gap between the two numbers as a prediction. That is wrong, because sites also disappear, and not every platform loses them at the same speed.

From 2023 to 2025, sites without a CMS had a share of new sites that was 4 to 6 points above their share of all sites. Their total share still stayed around 46%. The reason: those sites also disappear faster. Of the sites without a CMS in November 2025, 42% were no longer in the data a year later. For WordPress that was 34%. A group that loses sites faster needs a higher share of new sites just to stay where it is.

So I look at two things. The first is whether the gap is bigger than what is normal for that platform. WordPress was 3 to 4 points below its total share for three years, and now it is 9 points below. The second is whether the gap is changing. A steady gap means a steady share. A growing gap means the total will follow.

## What it does not tell you

Share of new lags less than total share. It still lags, and it has its own blind spots:

- New means new in the data, not newly built. The HTTP Archive only crawls sites with enough visitors to be in the Chrome UX Report. A site built three years ago that got its first real traffic this year counts as new.
- The window is 12 months. A site launched 11 months ago and a site launched last week are both new.
- A site that changes its address counts as new. Moving from http to https, or to a new domain, makes a site new at the new address.
- In 2019 and 2022 the crawl grew a lot. Most new sites in those years were not new on the web. They were added to the crawl.
- Detection changes. When the HTTP Archive starts detecting a platform, or stops, the numbers jump.

For all of these reasons, I trust the direction over more than a few months, and not a single month.

## New sites moved away from CMSes

With that in mind, this is the share of new sites for the last three Novembers:

| Share of new sites | 2024 | 2025 | 2026 |
| --- | ---: | ---: | ---: |
| Any CMS | 49.36% | 47.91% | 37.01% |
| WordPress | 31.95% | 30.73% | 21.93% |
| No CMS | 50.64% | 52.09% | 62.99% |

For years, about half of all new sites used a CMS. Now it is a bit more than a third. WordPress had 1,455,170 new sites in November 2025 and 1,083,189 in November 2026, while the total number of new sites went up. Most of that drop happened between May and November of this year.

The sites that took their place are sites without a CMS, and they are built with JavaScript frameworks. Among new sites without a CMS:

| Framework | November 2025 | November 2026 |
| --- | ---: | ---: |
| React | 15.45% | 23.30% |
| Next.js | 7.14% | 13.51% |
| React Router | 3.34% | 6.88% |
| Astro | 0.83% | 2.11% |
| TanStack Start | 0.00% | 1.45% |

In site counts, React went from 381,039 new sites to 725,111. Next.js went from 176,089 to 420,479.

I wrote in March that [the real movement is away from CMSes entirely](/do-you-need-a-cms/). I did not expect the numbers to show it this fast.

## Is the drop real?

A change this big in six months made me suspicious. A broken detection rule could produce the same numbers. So I checked three things.

The first is where the new sites are. If this was a wave of test projects on free hosting, they would sit on addresses like `vercel.app` and `netlify.app`. Those did grow: `vercel.app` went from 4,992 new sites to 17,330. But that is small. New sites without a CMS on their own domain went from 1.46 million to 2.02 million. These are real sites on real domains.

The second is what existing WordPress sites did. Of the WordPress sites in November 2025, 160,453 had no CMS a year later. The year before, that was 69,233. More than half of the increase are sites where the crawl now finds a framework, mostly React, Next.js and Astro. Those sites were rebuilt. For the rest, the crawl finds no technology at all, and that part could be a detection problem.

The third is whether sites just disappeared. They did, more than before: 34% of the WordPress sites of November 2025 were no longer in the data a year later, against 29% the year before. But that went up for sites without a CMS too, from 35% to 42%. The whole crawl shrank by 6.3% this year. That makes site counts lower for everybody. It does not explain why the mix of new sites changed.

This is also the answer to Rae's question. WordPress sites are not dropping out faster than the rest. Sites without a CMS drop out faster, and still their number holds, because so many new ones come in.

So I think the drop is largely real. What I cannot see in this data is why. The obvious guess is AI: the best known tools that build a site from a prompt produce React or Next.js sites. That fits the table above. But the data shows the framework, not the tool that wrote the code. Treat it as my best guess, not as a measurement.

## Where there is still growth

Because the crawl shrank, almost every site count went down this year. A few platforms grew anyway, in share and in number of sites:

| Platform | Share, November 2025 | Share, November 2026 | Sites, November 2025 | Sites, November 2026 |
| --- | ---: | ---: | ---: | ---: |
| Shopify | 4.17% | 5.08% | 659,774 | 752,726 |
| Sanity | 0.06% | 0.12% | 9,047 | 18,099 |
| Odoo | 0.11% | 0.15% | 17,720 | 21,699 |
| Framer | 0.12% | 0.15% | 19,276 | 22,341 |

Shopify is the only large platform that is still growing. Its share of new sites, 5.61%, is above its share of all sites, so that growth is not done. Sanity doubled, from a small base. It is a headless CMS, which is what you would expect to grow when more sites are built with frameworks.

Inside WordPress, three things grew in a group that got smaller. The share is a percentage of WordPress sites:

| | Share, November 2025 | Share, November 2026 | Sites, November 2025 | Sites, November 2026 |
| --- | ---: | ---: | ---: | ---: |
| WordPress Site Editor | 1.57% | 2.17% | 86,878 | 100,110 |
| Bricks | 0.28% | 0.45% | 15,282 | 20,631 |
| Kadence WP Blocks | 1.36% | 1.67% | 75,470 | 76,983 |

RankMath also grew its share of WordPress sites, from 11.04% to 13.04%. Its number of sites went down a little, from 611,249 to 602,938, because WordPress itself lost so many.

## Where the gap is big

These are the platforms where share of new sites and share of all sites are far apart, or where the gap changed a lot in a year:

| | Share of all | Share of new | Gap now | Gap a year ago |
| --- | ---: | ---: | ---: | ---: |
| WordPress | 31.21% | 21.93% | −9.28 | −4.29 |
| WooCommerce | 6.39% | 4.37% | −2.02 | −1.11 |
| Yoast SEO, of WordPress sites | 43.53% | 37.24% | −6.29 | −5.25 |
| RankMath, of WordPress sites | 13.04% | 17.59% | +4.55 | +3.74 |
| Elementor, of WordPress sites | 34.01% | 40.42% | +6.41 | +8.62 |

WooCommerce follows WordPress down. In the eCommerce numbers of the report, Shopify (5.63%) is now bigger than WooCommerce (4.37%) on new sites. On all sites, WooCommerce is still ahead, 6.39% against 5.10%. If nothing changes, that order will flip.

Yoast SEO is the plugin I started, so I will just give the numbers. It is on 43.53% of all WordPress sites and on 37.24% of new ones. RankMath is at 13.04% and 17.59%. Both gaps grew a little this year.

Elementor is still far above its total share on new WordPress sites, but the gap is getting smaller. In 2021 I called it [WordPress' secret growth driver](/elementor-wordpress-secret-growth-driver/). It still is the most picked page builder by far. It is just no longer pulling away.

## It is not only WordPress

The hosted site builders lost share of new sites too:

| Share of new sites | November 2025 | November 2026 |
| --- | ---: | ---: |
| Wix | 2.86% | 2.15% |
| Squarespace | 1.48% | 1.13% |
| Webflow | 0.82% | 0.63% |
| Tilda | 0.80% | 0.56% |
| Duda | 0.52% | 0.40% |

A year ago, Wix and Webflow had a higher share of new sites than of all sites. Now both are below it. In 2022, [the winners were Wix and Squarespace](/wordpress-market-share-shrinking/). This year they lose new sites to the same thing WordPress loses them to.

The older open source CMSes have had this problem for longer. Joomla, Drupal, PrestaShop and TYPO3 each have a share of new sites that is about half of their total share, or less. For TYPO3 it is a third: 0.13% of new sites against 0.40% of all sites.

## What I take from it

Total market share says WordPress went from 35% to 31% in a year. That is a big drop, but it sounds like a platform that still runs a third of the web, which it does. Share of new sites says that of the sites that showed up this year, just over one in five runs WordPress, and that this number is falling fast.

Both numbers are true. If you build products for a platform, I think the second one is the one to watch. The [report](/cms-market-share/) has both for every platform, every month.
