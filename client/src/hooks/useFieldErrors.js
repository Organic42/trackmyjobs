import { useCallback, useState } from 'react';

/**
 * Maps an ApiError's details ([{ field, message }]) to { field: message } for
 * inline form errors; anything without a field becomes the form-level message.
 */
export function useFieldErrors() {
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleError = useCallback((err) => {
    const byField = {};
    for (const d of err.details || []) if (d.field) byField[d.field] = d.message;
    setErrors(byField);
    setFormError(Object.keys(byField).length ? '' : err.message || 'Something went wrong');
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
    setFormError('');
  }, []);

  return { errors, formError, handleError, clearErrors };
}
