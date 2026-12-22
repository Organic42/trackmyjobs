import { useCallback, useEffect, useState } from 'react';
import { applicationsApi } from '../api/client.js';

/**
 * Owns the board's server data. Every change goes to the API and then reloads, so the
 * follow-up clock and insights always come from the server's rules.
 */
export function useApplications() {
  const [applications, setApplications] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const [list, summary] = await Promise.all([
        applicationsApi.list(),
        applicationsApi.insights(),
      ]);
      setApplications(list.applications);
      setInsights(summary.insights);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Shows the card in its new column immediately; the reload corrects it if saving fails. */
  const move = useCallback(
    async (id, status) => {
      setApplications((current) =>
        current.map((app) => (app._id === id ? { ...app, status, nextAction: null } : app)),
      );
      try {
        await applicationsApi.update(id, { status });
      } finally {
        await reload();
      }
    },
    [reload],
  );

  return { applications, insights, loading, error, reload, move };
}
