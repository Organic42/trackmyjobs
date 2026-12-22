import { formatDay } from '../lib/format.js';
import Monogram from './Monogram.jsx';
import QuietMeter from './QuietMeter.jsx';

/** One feed item: a company that has been quiet long enough to need a decision. */
export default function FollowUpPost({ application, onOpen, onFollowUp, onClose }) {
  const { company, role, location, appliedDate, nextAction } = application;
  const shouldClose = nextAction.type === 'close';
  const details = [location, appliedDate && `Applied ${formatDay(appliedDate)}`].filter(Boolean);

  return (
    <article className="card post">
      <header>
        <Monogram name={company} />
        <div>
          <h2>{company}</h2>
          <p>{role}</p>
          {details.length > 0 && <p className="hint">{details.join(' · ')}</p>}
        </div>
      </header>
      <QuietMeter application={application} showStages />
      <footer>
        {shouldClose ? (
          <button className="btn" onClick={() => onClose(application)}>
            Close as no reply
          </button>
        ) : (
          <button className="btn" onClick={() => onFollowUp(application)}>
            I followed up
          </button>
        )}
        <button className="btn btn-outline" onClick={() => onOpen(application._id)}>
          View details
        </button>
      </footer>
    </article>
  );
}
