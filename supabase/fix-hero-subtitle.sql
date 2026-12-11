-- One-off copy cleanup: drop the old "An engineer in the making" opening from
-- the saved hero subtitle. Safe to re-run (matches only that exact prefix).
update site_settings
set value = jsonb_set(
  value,
  '{subtitle}',
  to_jsonb(regexp_replace(value ->> 'subtitle', '^\s*An engineer in the making\s*,\s*', '', 'i'))
)
where key = 'hero'
  and (value ->> 'subtitle') ~* '^\s*An engineer in the making\s*,';
