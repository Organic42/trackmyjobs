import { useEffect, useRef, useState } from 'react';
import { COLUMNS } from '../lib/status.js';
import ApplicationCard from './ApplicationCard.jsx';

const columnOf = (application) =>
  COLUMNS.findIndex((column) => column.statuses.includes(application.status));

export default function Board({ applications, onOpen, onMove }) {
  const [dropTarget, setDropTarget] = useState(null);
  const refocusId = useRef(null);

  // Changing column re-creates the card, which would lose keyboard focus. Put it back.
  useEffect(() => {
    if (!refocusId.current) return;
    document.getElementById(`job-${refocusId.current}`)?.focus();
    refocusId.current = null;
  }, [applications]);

  function moveToColumn(application, column) {
    if (!application || !column || column.statuses.includes(application.status)) return;
    onMove(application, column);
  }

  function handleDrop(event, column) {
    event.preventDefault();
    setDropTarget(null);
    const id = event.dataTransfer.getData('text/plain');
    moveToColumn(
      applications.find((app) => app._id === id),
      column,
    );
  }

  function handleStep(application, step) {
    refocusId.current = application._id;
    moveToColumn(application, COLUMNS[columnOf(application) + step]);
  }

  return (
    <div className="board">
      {COLUMNS.map((column) => {
        const cards = applications.filter((app) => column.statuses.includes(app.status));
        return (
          <section
            key={column.id}
            className={`column column-${column.id} ${dropTarget === column.id ? 'is-target' : ''}`}
            aria-label={column.label}
            onDragOver={(event) => {
              event.preventDefault(); // required for the browser to allow a drop
              setDropTarget(column.id);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(null);
            }}
            onDrop={(event) => handleDrop(event, column)}
          >
            <h2>
              {column.label} <span>{cards.length}</span>
            </h2>
            <ul>
              {cards.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  onOpen={onOpen}
                  onStep={handleStep}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
