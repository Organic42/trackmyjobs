import { useEffect, useRef, useState } from 'react';
import { applicationsApi } from '../api/client.js';
import ApplicationForm from './ApplicationForm.jsx';
import QuietMeter from './QuietMeter.jsx';
import Timeline from './Timeline.jsx';

/**
 * Side panel for adding (no id) or viewing one application. The native <dialog> gives us
 * the focus trap, Escape to close and background blocking for free.
 */
export default function ApplicationSheet({ id, onClose, onSaved, onFollowUp, onDelete }) {
  const dialogRef = useRef(null);
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    if (!id) return;
    applicationsApi
      .get(id)
      .then((res) => setApplication(res.application))
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSubmit(values) {
    if (id) await applicationsApi.update(id, values);
    else await applicationsApi.create(values);
    onSaved(id ? 'Changes saved' : `${values.company} added`);
  }

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
    >
      <div className="sheet-body">
        <header>
          <h2 id="sheet-title">{id ? (application?.company ?? 'Loading…') : 'Add application'}</h2>
          <button className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </header>

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        {application?.nextAction && (
          <div className="sheet-wait">
            <QuietMeter application={application} />
            <button className="btn" onClick={() => onFollowUp(application)}>
              I followed up
            </button>
          </div>
        )}
        {application?.jobUrl && (
          <a href={application.jobUrl} target="_blank" rel="noreferrer">
            Open job posting
          </a>
        )}

        {(!id || application) && (
          <ApplicationForm application={application} onSubmit={handleSubmit} />
        )}

        {application && (
          <>
            <Timeline events={application.events} />
            {confirmingDelete ? (
              <div className="confirm">
                <p>Delete this application and its timeline? This can’t be undone.</p>
                <button className="btn btn-danger" onClick={() => onDelete(application)}>
                  Delete application
                </button>
                <button className="btn btn-outline" onClick={() => setConfirmingDelete(false)}>
                  Keep it
                </button>
              </div>
            ) : (
              <button className="btn btn-outline" onClick={() => setConfirmingDelete(true)}>
                Delete…
              </button>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
