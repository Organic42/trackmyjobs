const DAY_MONTH = { day: 'numeric', month: 'short' };

/** Applied dates are calendar days stored as UTC midnight, so they are always shown in UTC. */
export const formatDay = (value) =>
  new Date(value).toLocaleDateString(undefined, { ...DAY_MONTH, timeZone: 'UTC' });

/** Timeline events are real moments, so they are shown in the user's own time zone. */
export const formatMoment = (value) => new Date(value).toLocaleDateString(undefined, DAY_MONTH);

/** Today as YYYY-MM-DD in the user's time zone, the format <input type="date"> needs. */
export const todayInputValue = () => new Date().toLocaleDateString('en-CA');

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
