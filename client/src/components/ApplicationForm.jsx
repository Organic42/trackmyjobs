import { useState } from 'react';
import { useFieldErrors } from '../hooks/useFieldErrors.js';
import { todayInputValue } from '../lib/format.js';
import { STATUS_LABELS } from '../lib/status.js';
import FormField from './FormField.jsx';

const toFormValues = (app) => ({
  company: app?.company ?? '',
  role: app?.role ?? '',
  status: app?.status ?? 'applied',
  location: app?.location ?? '',
  jobUrl: app?.jobUrl ?? '',
  stipend: app?.stipend ?? '',
  appliedDate: app ? (app.appliedDate?.slice(0, 10) ?? '') : todayInputValue(),
  notes: app?.notes ?? '',
});

/** Create/edit form. Validation lives on the server; its field errors are shown inline. */
export default function ApplicationForm({ application, onSubmit }) {
  const [values, setValues] = useState(() => toFormValues(application));
  const [saving, setSaving] = useState(false);
  const { errors, formError, handleError, clearErrors } = useFieldErrors();

  const isWishlist = values.status === 'wishlist';

  async function handleSubmit(event) {
    event.preventDefault();
    clearErrors();
    setSaving(true);
    try {
      // Nothing has been sent for a wishlist item, so it has no applied date.
      await onSubmit(isWishlist ? { ...values, appliedDate: '' } : values);
    } catch (err) {
      handleError(err);
      setSaving(false);
    }
  }

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}
      <FormField label="Company" {...field('company')} />
      <FormField label="Role" {...field('role')} />
      <div className="form-row">
        <FormField label="Status" as="select" {...field('status')}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
        {!isWishlist && <FormField label="Applied on" type="date" {...field('appliedDate')} />}
      </div>
      <FormField label="Location" {...field('location')} />
      <FormField label="Link to the job" type="url" placeholder="https://" {...field('jobUrl')} />
      <FormField
        label="Monthly stipend (rupees)"
        type="number"
        min="0"
        step="1"
        {...field('stipend')}
      />
      <FormField label="Notes" as="textarea" rows={3} {...field('notes')} />
      <button className="btn" disabled={saving}>
        {saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}
      </button>
    </form>
  );
}
