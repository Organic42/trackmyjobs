export const STATUS_LABELS = {
  wishlist: 'Wishlist',
  applied: 'Applied',
  interview: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
  'no-reply': 'No reply',
};

/** Board columns. "Closed" shows two statuses; dropping a card there marks it rejected. */
export const COLUMNS = [
  { id: 'wishlist', label: 'Wishlist', statuses: ['wishlist'] },
  { id: 'applied', label: 'Applied', statuses: ['applied'] },
  { id: 'interview', label: 'Interviewing', statuses: ['interview'] },
  { id: 'offer', label: 'Offer', statuses: ['offer'] },
  { id: 'rejected', label: 'Closed', statuses: ['rejected', 'no-reply'] },
];
