-- One-off data cleanup: the tag "riendship" was a typo for "friendship".
-- Safe to re-run: it only touches rows that still contain the typo.
update posts
set tags = array_replace(tags, 'riendship', 'friendship')
where tags is not null
  and 'riendship' = any(tags);
