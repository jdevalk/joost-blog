import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
    const body = `---
title: Research
description: Data reports and research by Joost de Valk — CMS market share and web technology studies.
canonical: https://joost.blog/research/
---

# Research

Data reports and studies on CMS market share and web technology adoption.

- [CMS market share](/cms-market-share/) — monthly CMS market share from the HTTP Archive: share of all sites and of new sites for WordPress, Shopify, Wix and more. Includes a [WordPress ecosystem](/cms-market-share/wordpress/) page.
- [Can I safely use AVIF or WebP share images?](/use-avif-webp-share-images/) — platform-by-platform test results for AVIF and WebP support in og:image and twitter:image.
`;

    return new Response(body, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Link: '<https://joost.blog/research/>; rel="canonical"'
        }
    });
};
