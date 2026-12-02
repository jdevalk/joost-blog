-- Builds the per-site table for one crawl from the HTTP Archive.
-- This is the only query that reads httparchive.crawl.pages.
-- Parameter: @date (DATE), the crawl date. Crawls are dated the 1st of the month.
DELETE FROM sites WHERE date = @date;

INSERT INTO sites (date, page, `rank`, platform, ecommerce, wp_ext, stack)
WITH src AS (
  SELECT page, `rank`, technologies
  FROM `httparchive.crawl.pages`
  WHERE date = @date AND client = 'mobile' AND is_root_page
  -- A few pages appear twice in a crawl. Keep one row per page.
  QUALIFY ROW_NUMBER() OVER (PARTITION BY page ORDER BY `rank`, ARRAY_LENGTH(technologies) DESC) = 1
),
tech AS (
  SELECT
    page,
    `rank`,
    ARRAY(
      SELECT AS STRUCT
        -- Technologies that were renamed keep one name.
        CASE t.technology
          WHEN 'Concrete5' THEN 'Concrete CMS'
          WHEN 'SilverStripe' THEN 'Silverstripe'
          WHEN 'Sitefinity' THEN 'Progress Sitefinity'
          WHEN 'Bigcommerce' THEN 'BigCommerce'
          WHEN 'All in One SEO Pack' THEN 'All in One SEO'
          ELSE t.technology
        END AS name,
        -- Category names changed case over the years.
        ARRAY(SELECT LOWER(c) FROM UNNEST(t.categories) AS c) AS cats
      FROM UNNEST(technologies) AS t
      -- A few crawls hold a technology without a name.
      WHERE t.technology IS NOT NULL
    ) AS t
  FROM src
),
flagged AS (
  SELECT
    page,
    `rank`,
    t,
    EXISTS(SELECT 1 FROM UNNEST(t) WHERE name = 'WordPress') AS is_wordpress,
    -- A CMS is any technology in the CMS category. These seven were only put
    -- in that category later: Shopify, Magento, OpenCart, PrestaShop and
    -- Webflow between the October 2023 and October 2024 crawls, Framer Sites
    -- between October 2024 and 2025, Ghost between October 2020 and 2021.
    -- They count as a CMS in every month so the history has no artificial jump.
    (
      SELECT MAX(name)
      FROM UNNEST(t)
      WHERE 'cms' IN UNNEST(cats)
        OR name IN ('Shopify', 'Magento', 'OpenCart', 'PrestaShop', 'Webflow', 'Framer Sites', 'Ghost')
    ) AS last_cms
  FROM tech
),
site AS (
  SELECT
    page,
    `rank`,
    t,
    is_wordpress,
    -- One platform per site: WordPress if detected, else the CMS whose name
    -- sorts last (the rule of the old report).
    IF(is_wordpress, 'WordPress', last_cms) AS platform
  FROM flagged
)
SELECT
  @date AS date,
  page,
  `rank`,
  platform,
  -- One eCommerce system per site: a named system if detected, else
  -- 'Cart Functionality' (a shop was seen, the system was not recognized).
  COALESCE(
    (
      SELECT MAX(name)
      FROM UNNEST(t)
      WHERE 'ecommerce' IN UNNEST(cats)
        AND name NOT IN ('Cart Functionality', 'Google Analytics Enhanced eCommerce', 'Wix')
    ),
    IF(EXISTS(SELECT 1 FROM UNNEST(t) WHERE name = 'Cart Functionality'), 'Cart Functionality', NULL)
  ) AS ecommerce,
  IF(
    is_wordpress,
    ARRAY(
      SELECT AS STRUCT
        name,
        CASE
          WHEN name IN ('Yoast SEO', 'RankMath SEO', 'All in One SEO', 'The SEO Framework', 'Slim SEO') THEN 'seo plugin'
          WHEN name IN ('GoDaddy CoBlocks', 'Kadence WP Blocks', 'Spectra', 'GenerateBlocks', 'Stackable', 'Otter Blocks', 'Genesis blocks', 'Essential Blocks') THEN 'block library'
          ELSE 'page builder'
        END AS kind
      FROM UNNEST(t)
      WHERE name IN ('Yoast SEO', 'RankMath SEO', 'All in One SEO', 'The SEO Framework', 'Slim SEO')
        OR name IN ('GoDaddy CoBlocks', 'Kadence WP Blocks', 'Spectra', 'GenerateBlocks', 'Stackable', 'Otter Blocks', 'Genesis blocks', 'Essential Blocks')
        OR 'page builders' IN UNNEST(cats)
        OR 'landing page builders' IN UNNEST(cats)
      GROUP BY name
    ),
    []
  ) AS wp_ext,
  IF(
    platform IS NULL,
    ARRAY(
      SELECT AS STRUCT
        name,
        CASE
          WHEN LOGICAL_OR('page builders' IN UNNEST(cats) OR 'landing page builders' IN UNNEST(cats)) THEN 'site builder'
          WHEN LOGICAL_OR('static site generator' IN UNNEST(cats)) THEN 'static site generator'
          WHEN LOGICAL_OR('web frameworks' IN UNNEST(cats)) THEN 'web framework'
          ELSE 'javascript framework'
        END AS kind
      FROM UNNEST(t)
      WHERE 'page builders' IN UNNEST(cats)
        OR 'landing page builders' IN UNNEST(cats)
        OR 'static site generator' IN UNNEST(cats)
        OR 'web frameworks' IN UNNEST(cats)
        OR 'javascript frameworks' IN UNNEST(cats)
      GROUP BY name
    ),
    []
  ) AS stack
FROM site;
