import { plural } from '../lib/format.js';

export default function InsightsPanel({ insights }) {
  if (!insights) return null;

  const { sent, answered, interviewed, offers, responseRate, medianDaysToReply } = insights;
  const steps = [
    ['Sent', sent],
    ['Got a reply', answered],
    ['Interviewed', interviewed],
    ['Offers', offers],
  ];

  return (
    <section className="card insights">
      <h2>How it’s going</h2>
      <p>
        {sent === 0 ? (
          'Your reply rate will appear after your first application.'
        ) : (
          <>
            <strong>{responseRate}%</strong> of applications got a reply
            {medianDaysToReply !== null && (
              <>
                , typically after <strong>{plural(medianDaysToReply, 'day')}</strong>
              </>
            )}
            .
          </>
        )}
      </p>
      <dl>
        {steps.map(([label, count]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <i style={{ width: `${sent ? (count / sent) * 100 : 0}%` }} />
              <span>{count}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
