-- Sites and new sites per platform and CrUX rank bucket, for one crawl.
-- New site: a page in this crawl that was not in the crawl exactly 12 months earlier.
-- Parameter: @date (DATE).
DELETE FROM platform_monthly WHERE date = @date;

INSERT INTO platform_monthly (date, platform, `rank`, sites, new_sites)
WITH prev AS (
  SELECT page FROM sites WHERE date = DATE_SUB(@date, INTERVAL 12 MONTH)
)
SELECT
  @date AS date,
  IFNULL(c.platform, 'No CMS') AS platform,
  c.`rank`,
  COUNT(*) AS sites,
  IF((SELECT COUNT(*) FROM prev) = 0, NULL, COUNTIF(p.page IS NULL)) AS new_sites
FROM sites AS c
LEFT JOIN prev AS p ON p.page = c.page
WHERE c.date = @date
GROUP BY platform, c.`rank`;
