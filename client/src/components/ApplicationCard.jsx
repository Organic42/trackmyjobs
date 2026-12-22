import { formatDay } from '../lib/format.js';
import Monogram from './Monogram.jsx';
import QuietMeter from './QuietMeter.jsx';

export default function ApplicationCard({ application, onOpen, onStep }) {
  const { _id, company, role, location, appliedDate, status } = application;
  const details = [location, appliedDate && `Applied ${formatDay(appliedDate)}`].filter(Boolean);

  function handleKeyDown(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!event.shiftKey || !step) return;
    event.preventDefault();
    onStep(application, step);
  }

  return (
    <li
      className="job"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', _id);
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <button
        id={`job-${_id}`}
        className="job-open"
        onClick={() => onOpen(_id)}
        onKeyDown={handleKeyDown}
        aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
      >
        <Monogram name={company} />
        <span>
          <strong>{company}</strong>
          <span>{role}</span>
        </span>
      </button>
      {details.length > 0 && <p>{details.join(' · ')}</p>}
      {status === 'no-reply' && <p>Closed without a reply</p>}
      <QuietMeter application={application} />
    </li>
  );
}
