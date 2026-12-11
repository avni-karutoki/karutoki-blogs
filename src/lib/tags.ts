/** Known data typos are corrected at read time so the public site stays tidy
 *  until the underlying rows are cleaned up (see supabase/fix-tag-typo.sql). */
const TAG_FIXES: Record<string, string> = {
  riendship: "friendship",
};

export function normalizeTag(tag: string): string {
  const trimmed = tag.trim();
  return TAG_FIXES[trimmed.toLowerCase()] ?? trimmed;
}
