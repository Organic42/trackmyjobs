const DAY_MS = 24 * 60 * 60 * 1000;

// Fictional companies. `applied`, `replied` and `followUps` are "days ago".
const SAMPLES = [
  {
    company: 'Northwind Labs',
    role: 'Backend Intern',
    location: 'Bengaluru',
    status: 'applied',
    applied: 9,
  },
  {
    company: 'Papaya Pay',
    role: 'Full-Stack Intern',
    location: 'Mumbai',
    status: 'applied',
    applied: 17,
    followUps: [8],
  },
  {
    company: 'Quillstack',
    role: 'Software Developer Intern',
    location: 'Remote',
    status: 'applied',
    applied: 25,
    followUps: [17, 9],
  },
  {
    company: 'Tidewater Systems',
    role: 'Platform Intern',
    location: 'Pune',
    status: 'applied',
    applied: 3,
  },
  {
    company: 'Kite & Key',
    role: 'Frontend Intern',
    location: 'Remote',
    status: 'interview',
    applied: 14,
    replied: 2,
    notes: 'Second round is a pairing session on React.',
  },
  {
    company: 'Marlow Health',
    role: 'Node.js Intern',
    location: 'Hyderabad',
    status: 'interview',
    applied: 19,
    replied: 8,
  },
  {
    company: 'Fernway',
    role: 'Web Engineering Intern',
    location: 'Mumbai',
    status: 'offer',
    applied: 24,
    replied: 15,
  },
  {
    company: 'Obsidian Freight',
    role: 'SDE Intern',
    location: 'Chennai',
    status: 'rejected',
    applied: 21,
    replied: 16,
  },
  {
    company: 'Lumen Atlas',
    role: 'Data Engineering Intern',
    location: 'Remote',
    status: 'no-reply',
    applied: 40,
    followUps: [32, 24],
    closed: 16,
  },
  {
    company: 'Harbour & Pine',
    role: 'Product Engineering Intern',
    location: 'Goa',
    status: 'wishlist',
    notes: 'Applications open in January.',
  },
  { company: 'Cobalt Works', role: 'DevOps Intern', location: 'Remote', status: 'wishlist' },
];

/** Builds realistic applications dated relative to `now`, so due follow-ups are always present. */
export function buildSampleApplications(userId, now = new Date()) {
  const daysAgo = (days) => new Date(now.getTime() - days * DAY_MS);

  return SAMPLES.map(({ applied, replied, closed, followUps = [], status, ...details }) => {
    const firstStatus = applied === undefined ? 'wishlist' : 'applied';
    const events = [{ type: 'created', to: firstStatus, at: daysAgo(applied ?? 1) }];

    for (const days of followUps) events.push({ type: 'follow-up', at: daysAgo(days) });
    if (status === 'offer') {
      events.push({ type: 'status', from: 'applied', to: 'interview', at: daysAgo(replied) });
      events.push({ type: 'status', from: 'interview', to: 'offer', at: daysAgo(replied - 7) });
    } else if (status !== firstStatus) {
      events.push({ type: 'status', from: 'applied', to: status, at: daysAgo(replied ?? closed) });
    }

    return {
      ...details,
      user: userId,
      status,
      events,
      appliedDate: applied === undefined ? undefined : daysAgo(applied),
      respondedAt: replied === undefined ? undefined : daysAgo(replied),
      lastContactAt: applied === undefined ? undefined : events.at(-1).at,
      followUpCount: status === 'applied' ? followUps.length : 0,
    };
  });
}
