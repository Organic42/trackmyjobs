import { formatMoment } from '../lib/format.js';
import { STATUS_LABELS } from '../lib/status.js';

function describe(event) {
  if (event.type === 'created') return `Added to ${STATUS_LABELS[event.to]}`;
  if (event.type === 'follow-up') return 'Followed up';
  return `${STATUS_LABELS[event.from]} → ${STATUS_LABELS[event.to]}`;
}

export default function Timeline({ events }) {
  return (
    <section className="timeline">
      <h3>Timeline</h3>
      <ol>
        {[...events].reverse().map((event) => (
          <li key={`${event.at}-${event.type}`}>
            <time dateTime={event.at}>{formatMoment(event.at)}</time>
            <span>{describe(event)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
