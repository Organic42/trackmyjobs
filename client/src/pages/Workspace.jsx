import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { applicationsApi } from '../api/client.js';
import ApplicationSheet from '../components/ApplicationSheet.jsx';
import Navbar from '../components/Navbar.jsx';
import Welcome from '../components/Welcome.jsx';
import { useApplications } from '../hooks/useApplications.js';

const NEW = 'new';
const TOAST_MS = 4000;

/**
 * Layout for every signed-in page. It owns the data, the details panel and the toast, and
 * passes data and actions to the current page (Home or BoardPage) through the outlet.
 */
export default function Workspace() {
  const { applications, insights, loading, error, reload, move } = useApplications();
  const [openId, setOpenId] = useState(null); // null = closed, NEW = add form, otherwise an id
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  /** Runs an API action, then refreshes the page and reports what happened. */
  async function run(action, message) {
    try {
      await action();
      setOpenId(null);
      setToast(message);
      await reload();
    } catch (err) {
      setToast(err.message);
    }
  }

  const actions = {
    open: setOpenId,
    add: () => setOpenId(NEW),
    followUp: (app) =>
      run(() => applicationsApi.logFollowUp(app._id), `Follow-up logged for ${app.company}`),
    closeAsNoReply: (app) => run(() => move(app._id, 'no-reply'), `${app.company} closed`),
    moveToColumn: (app, column) =>
      run(() => move(app._id, column.id), `${app.company} moved to ${column.label}`),
    remove: (app) => run(() => applicationsApi.remove(app._id), `${app.company} deleted`),
    loadSample: () => run(applicationsApi.loadSample, 'Sample applications added'),
  };

  // Search results are shown on the board, wherever the search started.
  function handleSearch(text) {
    setSearch(text);
    if (text && pathname !== '/board') navigate('/board');
  }

  function renderPage() {
    if (loading) return <p className="page-message">Loading your applications…</p>;
    if (error) {
      return (
        <div className="page-message" role="alert">
          <p>{error}</p>
          <button className="btn" onClick={reload}>
            Try again
          </button>
        </div>
      );
    }
    if (pathname === '/break') {
      return (
        <Outlet
          context={{
            applications,
            insights,
            search,
            actions,
            gamePaused: openId !== null,
          }}
        />
      );
    }
    if (applications.length === 0) {
      return <Welcome onAdd={actions.add} onLoadSample={actions.loadSample} />;
    }
    return <Outlet context={{ applications, insights, search, actions }} />;
  }

  return (
    <>
      <Navbar
        search={search}
        onSearch={handleSearch}
        onAdd={actions.add}
        dueCount={applications.filter((app) => app.nextAction?.isDue).length}
      />
      <main>{renderPage()}</main>

      {openId && (
        <ApplicationSheet
          id={openId === NEW ? null : openId}
          onClose={() => setOpenId(null)}
          onSaved={(message) => run(async () => {}, message)}
          onFollowUp={actions.followUp}
          onDelete={actions.remove}
        />
      )}
      <p className={`toast ${toast ? 'is-visible' : ''}`} role="status">
        {toast}
      </p>
    </>
  );
}
