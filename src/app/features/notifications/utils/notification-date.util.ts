/**
 * notification-date.util.ts — Pure date-grouping/formatting helpers shared by
 * `NotificationsStore` (today/earlier grouping) and `NotificationItemComponent`
 * (per-item relative timestamp label), so the "start of day" business rule is
 * defined once instead of being re-derived in both places.
 */

/** Midnight (local time) for the given date — defaults to now. */
export function startOfLocalDay(d = new Date()): Date {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  return day;
}

/**
 * Formats an ISO timestamp relative to `now`:
 * - today   → localized time, e.g. "3:45 PM"
 * - yesterday → "Yesterday"
 * - older   → localized short date, e.g. "Jan 4"
 */
export function formatRelativeNotificationTime(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const startToday = startOfLocalDay(now);
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);

  if (date >= startToday) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  if (date >= startYesterday) {
    return 'Yesterday';
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
