import { formatMoment } from '../lib/format.js';
import Monogram from './Monogram.jsx';

/** Applications still inside their quiet period, soonest follow-up first. */
export default function UpcomingList({ applications, onOpen }) {
  if (applications.length === 0) return null;

  return (
    <section className="card upcoming">
      <h2>Coming up</h2>
      <ul>
        {applications.map((app) => (
          <li key={app._id}>
            <button onClick={() => onOpen(app._id)}>
              <Monogram name={app.company} />
              <span>
                <strong>{app.company}</strong>
                <span>{app.role}</span>
              </span>
              <time dateTime={app.nextAction.dueAt}>
                {app.nextAction.type === 'close' ? 'Close' : 'Follow up'} on{' '}
                {formatMoment(app.nextAction.dueAt)}
              </time>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
