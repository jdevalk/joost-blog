-- Where the sites of one crawl are 12 months later.
-- Stayed: same platform in both crawls. Switched: in both crawls, on a
-- different platform. Gone ("no longer in the data" on the page): not in the crawl exactly 12 months later.
-- Parameter: @date (DATE), the earlier crawl. Only run when the crawl
-- 12 months later is loaded.
DELETE FROM flows WHERE date = @date;

INSERT INTO flows (date, from_platform, to_platform, sites)
SELECT
  @date AS date,
  IFNULL(a.platform, 'No CMS') AS from_platform,
  CASE WHEN b.page IS NULL THEN 'Gone' ELSE IFNULL(b.platform, 'No CMS') END AS to_platform,
  COUNT(*) AS sites
FROM sites AS a
LEFT JOIN (SELECT page, platform FROM sites WHERE date = DATE_ADD(@date, INTERVAL 12 MONTH)) AS b
  ON b.page = a.page
WHERE a.date = @date
GROUP BY from_platform, to_platform;
