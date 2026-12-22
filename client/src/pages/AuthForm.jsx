import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import Monogram from '../components/Monogram.jsx';
import QuietMeter from '../components/QuietMeter.jsx';
import { useFieldErrors } from '../hooks/useFieldErrors.js';

// Shown beside the form to explain the product before anyone signs up.
const EXAMPLE = {
  company: 'Papaya Pay',
  role: 'Full-Stack Intern',
  followUpCount: 1,
  nextAction: { type: 'follow-up', quietDays: 7, isDue: true },
};

/** Shared login/register form; `mode` decides the fields and the API call. */
export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const { errors, formError, handleError, clearErrors } = useFieldErrors();

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    clearErrors();
    setSubmitting(true);
    try {
      if (isRegister) await register(values);
      else await login({ email: values.email, password: values.password });
    } catch (err) {
      handleError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth">
      <p className="brand">TrackMyJobs</p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h1>Know when to chase, and when to let go</h1>
        <h2>{isRegister ? 'Create your account' : 'Log in'}</h2>
        {formError && (
          <p className="alert" role="alert">
            {formError}
          </p>
        )}
        {isRegister && (
          <FormField
            label="Name"
            name="name"
            value={values.name}
            onChange={onChange}
            error={errors.name}
          />
        )}
        <FormField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          error={errors.email}
          autoComplete="email"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={onChange}
          error={errors.password}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          placeholder={isRegister ? 'At least 8 characters' : undefined}
        />
        <button className="btn" disabled={submitting}>
          {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>
        <p className="hint">
          {isRegister ? (
            <>
              Already have an account? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/register">Create an account</Link>
            </>
          )}
        </p>
      </form>

      <section className="auth-example" aria-label="Example">
        <div className="card post">
          <header>
            <Monogram name={EXAMPLE.company} />
            <div>
              <strong>{EXAMPLE.company}</strong>
              <p>{EXAMPLE.role}</p>
            </div>
          </header>
          <QuietMeter application={EXAMPLE} showStages />
        </div>
        <p>TrackMyJobs counts the days each company stays quiet and tells you what to do next.</p>
      </section>
    </main>
  );
}
