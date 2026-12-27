---
title: Elementor no longer <em>carries</em> WordPress
draft: true
seo:
  title: "Elementor no longer carries WordPress' growth"
  description: For years, Elementor's growth hid that the rest of WordPress was shrinking. In 2026 Elementor started losing share too, and so did WooCommerce.
  pageType: article
publishDate: 2026-12-27T00:00:00.000Z
excerpt: >-
  For years, Elementor's growth hid that the rest of WordPress was shrinking.
  In 2026 Elementor started losing share too. So did WooCommerce, WPBakery,
  Divi and the Block Editor.
categories:
  - Research
  - WordPress
---

In 2021 I asked whether Elementor was [WordPress' secret growth driver](/elementor-wordpress-secret-growth-driver/). Five years later I can answer that with better data. It was, and in 2026 it stopped.

Elementor was on 11.49% of all sites in March 2026. That was its peak. In December it was on 10.22%. WordPress itself went from 34.74% to 30.26% in a year.

Earlier this month I wrote that [only 22% of new sites run WordPress](/share-of-new/). This post looks inside WordPress, to see which parts of it stopped growing. My first guess was that WooCommerce and all the old page builders were losing ground, and that Elementor was not. I was right about the first part. Elementor is now going down with the rest.

## What I saw in 2021

Back then, I took WordPress' growth and subtracted Elementor's growth from it. In a few months, what was left had shrunk. I had eleven months of W3Techs data, so I kept it to a question.

Now I can do the same with the [HTTP Archive](https://httparchive.org/) data behind my [CMS market share report](/cms-market-share/). These are shares of all sites, every December:

| December | WordPress | With Elementor | Without Elementor |
| --- | ---: | ---: | ---: |
| 2022 | 35.42% | 6.81% | 28.61% |
| 2023 | 35.18% | 8.79% | 26.39% |
| 2024 | 35.13% | 10.38% | 24.75% |
| 2025 | 34.74% | 11.44% | 23.30% |
| 2026 | 30.26% | 10.22% | 20.04% |

Look at the last column. WordPress without Elementor lost share every single year. From 2022 to 2025 it lost 5.3 points. Elementor gained 4.6 points in the same time, so WordPress as a whole looked almost flat.

That does not mean those sites would not have picked WordPress without Elementor. Some would have used another page builder. But the growth was there, and nowhere else of that size.

In 2026, both columns went down. There was nothing left to hide the decline.

## Almost everything lost new sites

Total share is slow, so I also looked at new sites: sites that were not in the crawl 12 months earlier. I explained [how that works, and what it cannot tell you](/share-of-new/), in my previous post.

| Share of new sites | December 2025 | December 2026 | Relative change |
| --- | ---: | ---: | ---: |
| WordPress | 30.43% | 20.52% | −33% |
| Elementor | 12.53% | 8.12% | −35% |
| WooCommerce | 5.95% | 4.14% | −30% |
| Block Editor | 5.61% | 3.56% | −37% |
| WPBakery | 1.86% | 1.07% | −42% |
| Divi | 1.66% | 1.04% | −37% |
| Site Editor | 0.92% | 0.90% | −2% |

A site can use more than one of these, so the rows do not add up.

Most of these numbers are close together. If one product had made a mistake, you would see one number drop. Here, everything except the small Site Editor drops by about a third or more. That tells me the problem is not Elementor, or WooCommerce, or Divi. Fewer new sites start with WordPress, and everything that is built on WordPress feels it.

## The old page builders were already going down

For WPBakery, 2026 only made an old trend worse. Its share peaked in July 2022 at 4.46% of all sites, and it is at 2.41% now. SiteOrigin peaked a month later. Divi held on longer. It peaked in May 2024 at 2.34%, and is now at 1.89%.

You might think Elementor took those sites. Mostly, it did not. Of the WPBakery sites that were still on WordPress a year later, only 4% had moved to Elementor. People do not switch page builders much. These products shrink because old sites disappear and not enough new ones take their place.

## WooCommerce is not losing its shops to Shopify

WooCommerce kept growing longer than WordPress did. It peaked in January 2025, at 7.19% of all sites. In December 2026 it was at 6.27%.

The easy explanation is that shops move to Shopify. Very few do. Of all WooCommerce sites in December 2025, 0.8% were on Shopify a year later.

The difference is again in the new sites. Since August 2026, Shopify has had more new sites than WooCommerce every month. In December that was 6.07% against 4.14%. Shopify does well every December, so part of that gap is the season. The change over the year is not.

## What still holds up

Three things inside WordPress did not follow the rest down:

| Share of all sites | December 2025 | December 2026 |
| --- | ---: | ---: |
| Site Editor | 0.56% | 0.73% |
| Bricks | 0.10% | 0.14% |
| Breakdance | 0.05% | 0.07% |

But all three together are on less than 1% of all sites. Elementor added more than that in each of the three years before 2026. None of these is the next Elementor yet.

## Where the new sites went

If WordPress had kept its share of new sites from December 2025, it would now have about 500,000 more sites. That is roughly three quarters of the share it lost this year.

That share did not go to one other CMS. Shopify grew, from 4.73% to 6.07% of new sites, but Wix and Squarespace lost share too. Most of the change went to sites without a CMS. They went from 52% of new sites to 65%.

Existing sites are moving as well. Of the WordPress sites of December 2025, 182,820 had no CMS a year later. The year before, that was 70,830. On 28% of this year's group the crawl now finds Tailwind CSS, and on 18% it finds Next.js. Those sites were most likely rebuilt.

In 2021 I wrote that Elementor grew because it lets people build a site without knowing how to code. That was a very good reason to pick WordPress. Today you can describe a site to an AI tool and get one, and you do not need WordPress or a page builder for it. I think that is what we are looking at. But I cannot prove it with this data, because the crawl sees the framework and not the tool that wrote the code.

## Next month we will see more

Part of that is about to change. On December 16, the HTTP Archive [added a category for AI site generation](https://github.com/HTTPArchive/wappalyzer/pull/480) to its detection. Lovable, Base44, Emergent, Replit and Duda Vibe are in it. Until now, most of these counted as a CMS. The December crawl was already done by then, so January should be the first month with the new category.

The HTTP Archive also got [better at finding Lovable sites](https://github.com/HTTPArchive/wappalyzer/pull/466). My December numbers have 10,191 of them. The developer who made that change found one of the new signals on about 83,000 pages in the same crawl.

So expect a jump in January, and do not read it as growth. Most of it will be sites that were already there. The months after that will be the interesting ones.

It will not show everything either. A site that someone built with an AI coding tool and put on their own hosting will still look like any other Next.js or Astro site. But for the first time, we will be able to count at least a part of this group.

## What I take from it

For years, WordPress could lose ground everywhere else because Elementor kept bringing in new sites. I don't think another page builder will fix this. The people Elementor brought in wanted a site without having to write code, and they now have more ways to get one.

If WordPress wants those people back, it has to be the better place to build a site with AI. That is a job for the whole project, and not for one plugin.
