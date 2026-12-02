-- Frameworks and site builders on new sites without a CMS, for one crawl.
-- A site can use more than one, so the rows do not add up to the total.
-- The row '(all new sites without a CMS)' holds the total.
-- Parameter: @date (DATE). Only run when the crawl 12 months earlier is loaded.
DELETE FROM no_cms_new WHERE date = @date;

INSERT INTO no_cms_new (date, name, kind, sites)
WITH new_no_cms AS (
  SELECT c.page, c.stack
  FROM sites AS c
  LEFT JOIN (SELECT page FROM sites WHERE date = DATE_SUB(@date, INTERVAL 12 MONTH)) AS p ON p.page = c.page
  WHERE c.date = @date AND c.platform IS NULL AND p.page IS NULL
)
SELECT @date, s.name, ANY_VALUE(s.kind), COUNT(*)
FROM new_no_cms, UNNEST(stack) AS s
WHERE s.name IS NOT NULL
GROUP BY s.name
UNION ALL
SELECT @date, '(all new sites without a CMS)', 'total', COUNT(*) FROM new_no_cms
UNION ALL
SELECT @date, '(none of these)', 'total', COUNTIF(ARRAY_LENGTH(stack) = 0) FROM new_no_cms;
