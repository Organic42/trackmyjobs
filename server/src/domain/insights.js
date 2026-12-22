import { ANSWERED } from './status.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function median(numbers) {
  if (numbers.length === 0) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const hasReached = (app, status) =>
  app.status === status || app.events.some((event) => event.to === status);

// A "no-reply" application may still have been answered earlier (silence after an interview).
const wasAnswered = (app) => ANSWERED.includes(app.status) || Boolean(app.respondedAt);

/** Summarises how a search is going. Wishlist items are ignored: nothing was sent yet. */
export function buildInsights(applications) {
  const sent = applications.filter((app) => app.status !== 'wishlist');
  const answered = sent.filter(wasAnswered);

  const daysToReply = answered
    .filter((app) => app.respondedAt && app.appliedDate)
    .map((app) => Math.max(0, Math.round((app.respondedAt - app.appliedDate) / DAY_MS)));

  return {
    sent: sent.length,
    answered: answered.length,
    interviewed: sent.filter((app) => hasReached(app, 'interview')).length,
    offers: sent.filter((app) => app.status === 'offer').length,
    responseRate: sent.length ? Math.round((answered.length / sent.length) * 100) : null,
    // Median, not mean: one company replying after 60 days should not distort the picture.
    medianDaysToReply: median(daysToReply),
  };
}
