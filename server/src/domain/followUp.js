import { WAITING } from './status.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long to wait in silence before acting, and how many times to follow up before closing. */
export const QUIET_DAYS = 7;
export const MAX_FOLLOW_UPS = 2;

/**
 * Decides what the user should do next about one application.
 *
 * The clock starts at the last contact (applying, a follow-up, or a status change).
 * After 7 quiet days a follow-up is due. After 2 unanswered follow-ups and another
 * 7 quiet days, the advice is to close it. With no delays that is day 7, 14 and 21.
 *
 * Pure function: `now` is passed in so tests can control time.
 */
export function getNextAction({ status, lastContactAt, followUpCount = 0 }, now = new Date()) {
  if (!WAITING.includes(status) || !lastContactAt) return null;

  const elapsed = now.getTime() - lastContactAt.getTime();
  const quietDays = Math.max(0, Math.floor(elapsed / DAY_MS));

  return {
    type: followUpCount >= MAX_FOLLOW_UPS ? 'close' : 'follow-up',
    quietDays,
    isDue: quietDays >= QUIET_DAYS,
    dueAt: new Date(lastContactAt.getTime() + QUIET_DAYS * DAY_MS),
  };
}
