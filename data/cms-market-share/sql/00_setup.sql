-- Creates the dataset and tables. Safe to run again.
CREATE SCHEMA IF NOT EXISTS cms_market_share OPTIONS (location = 'US');

-- History must be kept, so nothing in the dataset may expire.
ALTER SCHEMA cms_market_share SET OPTIONS (default_table_expiration_days = NULL, default_partition_expiration_days = NULL);

-- One row per mobile root page per crawl.
CREATE TABLE IF NOT EXISTS sites (
  date DATE NOT NULL,
  page STRING NOT NULL,
  `rank` INT64,
  platform STRING,   -- the CMS. NULL means no CMS detected.
  ecommerce STRING,  -- the eCommerce system. NULL means none detected.
  wp_ext ARRAY<STRUCT<name STRING, kind STRING>>,  -- WordPress sites only: page builders, block libraries, SEO plugins.
  stack ARRAY<STRUCT<name STRING, kind STRING>>    -- sites without a CMS only: frameworks, static site generators, site builders.
)
PARTITION BY date
CLUSTER BY page;

-- Sites and new sites per platform and CrUX rank bucket.
CREATE TABLE IF NOT EXISTS platform_monthly (
  date DATE NOT NULL,
  platform STRING NOT NULL,
  `rank` INT64,
  sites INT64 NOT NULL,
  new_sites INT64  -- NULL when the crawl 12 months earlier is not loaded.
)
PARTITION BY DATE_TRUNC(date, YEAR);

-- Where the sites of one crawl are 12 months later.
CREATE TABLE IF NOT EXISTS flows (
  date DATE NOT NULL,          -- the earlier crawl
  from_platform STRING NOT NULL,
  to_platform STRING NOT NULL, -- 'Gone' when the page is not in the later crawl
  sites INT64 NOT NULL
)
PARTITION BY DATE_TRUNC(date, YEAR);

-- Frameworks and site builders on new sites without a CMS.
CREATE TABLE IF NOT EXISTS no_cms_new (
  date DATE NOT NULL,
  name STRING NOT NULL,
  kind STRING NOT NULL,
  sites INT64 NOT NULL,
  new_sites INT64
)
PARTITION BY DATE_TRUNC(date, YEAR);

-- Added later: sites that were not in the crawl 12 months earlier.
ALTER TABLE wordpress_monthly ADD COLUMN IF NOT EXISTS new_sites INT64;

CREATE TABLE IF NOT EXISTS ecommerce_monthly (
  date DATE NOT NULL,
  ecommerce STRING NOT NULL,
  sites INT64 NOT NULL,
  new_sites INT64    -- sites that were not in the crawl 12 months earlier
)
PARTITION BY DATE_TRUNC(date, YEAR);

CREATE TABLE IF NOT EXISTS wordpress_monthly (
  date DATE NOT NULL,
  name STRING NOT NULL,
  kind STRING NOT NULL,
  sites INT64 NOT NULL,
  new_sites INT64
)
PARTITION BY DATE_TRUNC(date, YEAR);

-- Added later: sites that were not in the crawl 12 months earlier.
ALTER TABLE wordpress_monthly ADD COLUMN IF NOT EXISTS new_sites INT64;
ALTER TABLE ecommerce_monthly ADD COLUMN IF NOT EXISTS new_sites INT64;
