-- Page builders, block libraries and SEO plugins on WordPress sites, for one crawl.
-- A site can use more than one, so the rows do not add up to the total.
-- New site: a WordPress site in this crawl whose page was not in the crawl
-- exactly 12 months earlier. new_sites is NULL when that crawl is not loaded.
-- Parameter: @date (DATE).
DELETE FROM wordpress_monthly WHERE date = @date;

INSERT INTO wordpress_monthly (date, name, kind, sites, new_sites)
WITH prev AS (
  SELECT page FROM sites WHERE date = DATE_SUB(@date, INTERVAL 12 MONTH)
),
wp AS (
  SELECT c.wp_ext, p.page IS NULL AS is_new
  FROM sites AS c
  LEFT JOIN prev AS p ON p.page = c.page
  WHERE c.date = @date AND c.platform = 'WordPress'
)
SELECT
  @date,
  e.name,
  e.kind,
  COUNT(*),
  IF((SELECT COUNT(*) FROM prev) = 0, NULL, COUNTIF(is_new))
FROM wp, UNNEST(wp_ext) AS e
WHERE e.name IS NOT NULL
GROUP BY e.name, e.kind
UNION ALL
SELECT
  @date,
  CONCAT('(no ', k, ')'),
  k,
  COUNTIF(NOT EXISTS(SELECT 1 FROM UNNEST(wp_ext) AS e WHERE e.kind = k)),
  IF((SELECT COUNT(*) FROM prev) = 0, NULL, COUNTIF(is_new AND NOT EXISTS(SELECT 1 FROM UNNEST(wp_ext) AS e WHERE e.kind = k)))
FROM wp, UNNEST(['page builder', 'block library', 'seo plugin']) AS k
GROUP BY k;
