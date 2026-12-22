import { describe, expect, it } from 'vitest';
import { getNextAction } from '../src/domain/followUp.js';
import { buildInsights } from '../src/domain/insights.js';

const NOW = new Date('2026-12-22T12:00:00Z');
const daysAgo = (days) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

describe('getNextAction', () => {
  const next = (overrides) =>
    getNextAction({ status: 'applied', lastContactAt: daysAgo(0), ...overrides }, NOW);

  it('becomes due on exactly the seventh quiet day', () => {
    expect(next({ lastContactAt: daysAgo(6.99) })).toMatchObject({ quietDays: 6, isDue: false });
    expect(next({ lastContactAt: daysAgo(7) })).toMatchObject({ quietDays: 7, isDue: true });
  });

  it('suggests two follow-ups, then closing', () => {
    const types = [0, 1, 2].map((followUpCount) => next({ followUpCount }).type);
    expect(types).toEqual(['follow-up', 'follow-up', 'close']);
  });

  it('has nothing to suggest when we are not waiting for a reply', () => {
    for (const status of ['wishlist', 'offer', 'rejected', 'no-reply']) {
      expect(next({ status, lastContactAt: daysAgo(30) })).toBeNull();
    }
  });

  it('never reports negative quiet days for a date in the future', () => {
    expect(next({ lastContactAt: daysAgo(-3) }).quietDays).toBe(0);
  });
});

describe('buildInsights', () => {
  const app = (status, overrides = {}) => ({ status, events: [], ...overrides });

  it('returns nulls instead of dividing by zero when nothing was sent', () => {
    expect(buildInsights([app('wishlist')])).toMatchObject({
      sent: 0,
      responseRate: null,
      medianDaysToReply: null,
    });
  });

  it('counts a rejection as a reply and ignores the wishlist', () => {
    const result = buildInsights([app('wishlist'), app('applied'), app('rejected')]);
    expect(result).toMatchObject({ sent: 2, answered: 1, responseRate: 50 });
  });

  it('remembers an interview even after a rejection', () => {
    const rejectedLater = app('rejected', { events: [{ type: 'status', to: 'interview' }] });
    expect(buildInsights([rejectedLater]).interviewed).toBe(1);
  });

  it('uses the median, so one very slow reply does not distort it', () => {
    const replyAfter = (days) =>
      app('interview', { appliedDate: daysAgo(100), respondedAt: daysAgo(100 - days) });
    expect(buildInsights([replyAfter(4), replyAfter(6), replyAfter(90)]).medianDaysToReply).toBe(6);
    expect(buildInsights([replyAfter(4), replyAfter(6)]).medianDaysToReply).toBe(5);
  });
});
