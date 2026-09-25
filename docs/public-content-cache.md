# Public content database caching

Anonymous page/post/search queries, homepage globals, bulletins, ministry lists/details,
calendar queries, and event/livestream candidates use Next's persistent Data Cache. Entries
revalidate after one hour and expire on CMS changes/deletes through the public-content plugin.
Media, folders, categories, forms, and other related public records also expire the shared tag,
so populated relationships refresh. The broad tag favors correctness over retaining unrelated
entries after an infrequent editorial update.

Query parameters, global population depth, calendar day/range, ministry month are included in cache keys. Event and livestream schedules are evaluated from
cached candidates on every render. Errors propagate out of the cache before safeLoad applies
its UI fallback, so a transient outage does not store an empty result.

Draft page/post queries and private school data bypass shared public reads. Scripts using
`disableRevalidate` suppress invalidation; affected content refreshes within the hourly cache
cycle. Reading citations captured during rendering use this flag because Next forbids tag
invalidation during render. The citation lookup itself stays uncached to see newly saved rows.

Deploy the application changes for these savings to reach production. No database migration
or Neon setting change is required. Compare Neon active hours and CU-hours over similar days
after deployment; traffic volume, bots, admin use, and other callers still affect usage. This
reduces database reads but does not guarantee the database will remain asleep or fit Free limits.

After deployment, check repeated visits to the homepage, bulletins, calendar, ministry pages,
and articles. Then publish/edit/unpublish content and verify the next public visit refreshes it.
Also check a draft preview and a private school portal session. Cache tests mock Next's cache
storage; deployment smoke checks verify the hosting platform's actual cache integration.
