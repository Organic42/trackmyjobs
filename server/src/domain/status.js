export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected', 'no-reply'];

/** Statuses where we are waiting to hear from the company. */
export const WAITING = ['applied', 'interview'];

/** Statuses that prove the company answered, even if the answer was no. */
export const ANSWERED = ['interview', 'offer', 'rejected'];
