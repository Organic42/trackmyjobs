import { useId } from 'react';

/** Label, control and inline error, linked together for screen readers. */
export default function FormField({ label, error, as: Control = 'input', ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && <small id={`${id}-error`}>{error}</small>}
    </div>
  );
}
