/**
 * Turns provider notices from the server ("Jev failed (2021: Insufficient AI
 * Gateway credits).") into plain language. Unknown notices pass through.
 */
export function friendlyNotice(notice: string): string {
  if (/Insufficient AI Gateway credits/i.test(notice)) {
    return "Jev couldn't run: the Cloudflare account has no AI credits. Add credits in the Cloudflare dashboard.";
  }
  const failed = notice.match(/^(.+?) failed \(.*\)\.?$/);
  if (failed) return `${failed[1]} didn't respond, so a fallback was used.`;
  const unavailable = notice.match(/^(.+?) was unavailable \(.*\)\.?$/);
  if (unavailable) return `${unavailable[1]} isn't available right now, so a fallback was used.`;
  return notice;
}

/** Friendly, de-duplicated notices from several runs. */
export function friendlyNotices(...lists: readonly (readonly string[] | undefined)[]): string[] {
  return [...new Set(lists.flatMap((l) => l ?? []).map(friendlyNotice))];
}
