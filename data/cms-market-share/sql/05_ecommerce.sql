-- Sites per eCommerce system, for one crawl. The base is all sites.
-- New site: a site in this crawl whose page was not in the crawl exactly
-- 12 months earlier. new_sites is NULL when that crawl is not loaded.
-- Parameter: @date (DATE).
DELETE FROM ecommerce_monthly WHERE date = @date;

INSERT INTO ecommerce_monthly (date, ecommerce, sites, new_sites)
WITH prev AS (
  SELECT page FROM sites WHERE date = DATE_SUB(@date, INTERVAL 12 MONTH)
)
SELECT
  @date,
  IFNULL(c.ecommerce, 'Not eCommerce'),
  COUNT(*),
  IF((SELECT COUNT(*) FROM prev) = 0, NULL, COUNTIF(p.page IS NULL))
FROM sites AS c
LEFT JOIN prev AS p ON p.page = c.page
WHERE c.date = @date
GROUP BY 2;
