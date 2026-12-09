import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import RequestError from '../components/RequestError';
import './login.css';

export default function Login() {
  const { login, authError, retryAuth } = useAuth();
  const nav = useNavigate();
  const [demoAccount, setDemoAccount] = useState('student');
  const [email, setEmail] = useState('student@giu-uni.de');
  const [password, setPassword] = useState('Password123');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const requestInFlight = useRef(false);

  const attemptLogin = async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      nav('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      requestInFlight.current = false;
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await attemptLogin();
  };

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-lockup"><span className="login-brand-mark">M</span><span>maker<span>loan</span></span></div>
        <div className="login-brand-message">
          <h1>GIU Makerspace</h1>
          <p>Equipment reservations, loans and safety briefings.</p>
        </div>
        <div className="login-brand-footer"><span>MakerLoan · Milestone 2</span></div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-form-heading"><span className="login-mobile-mark">M</span><h2>Sign in to MakerLoan</h2><p>Use your university account to continue.</p></div>
          {authError && <RequestError message={authError} onRetry={retryAuth} />}
          <form className="login-form" onSubmit={submit}>
            <label htmlFor="login-email">University email</label>
            <input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@giu-uni.de" required />
            <div className="login-password-label"><label htmlFor="login-password">Password</label></div>
            <div className="login-password-field">
              <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required />
              <button type="button" className="login-show-password" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
            </div>
            {error && <RequestError message={error} onRetry={attemptLogin} retrying={busy} />}
            <button className="login-submit" type="submit" disabled={busy}>{busy ? <><span className="login-spinner" /> Signing in…</> : <>Sign in <span aria-hidden="true">→</span></>}</button>
          </form>
          <details className="login-demo-note">
            <summary>Demo accounts</summary>
            <div className="login-demo-controls">
              <label htmlFor="demo-account">Test as</label>
              <select id="demo-account" value={demoAccount} onChange={(event) => setDemoAccount(event.target.value)}>
                <option value="student">Student</option>
                <option value="certified">Certified student</option>
                <option value="staff">Staff borrower</option>
                <option value="lecturer">Lecturer</option>
                <option value="desk">Desk assistant</option>
                <option value="manager">Manager</option>
                <option value="safety">Safety officer</option>
              </select>
              <button type="button" disabled={busy} onClick={() => {
                setEmail(`${demoAccount}@giu-uni.de`);
                setPassword('Password123');
                setError('');
                document.getElementById('login-email')?.focus();
              }}>Fill credentials</button>
            </div>
          </details>
        </div>
        <div className="login-copyright">German International University <span>·</span> MakerLoan prototype</div>
      </section>
    </main>
  );
}
