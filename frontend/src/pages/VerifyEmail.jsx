import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { readVerification, saveVerification, clearVerification } from '../utils/verificationSession';
import '../styles/auth.css';

const VerifyEmail = () => {
  const [session, setSession] = useState(readVerification);
  const [code, setCode] = useState('');
  const [now, setNow] = useState(Date.now);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = Math.max(0, Math.ceil(((session?.resendAt || 0) - now) / 1000));

  async function verify(e) {
    e.preventDefault();
    if (busy || !session || code.length !== 6) return;
    setBusy('verify');
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationToken: session.verificationToken, code })
      });
      const data = await res.json();
      if (res.ok && data.token && data.verified) {
        clearVerification();
        login(data);
        navigate('/');
      } else {
        setError(data.message || 'Code could not be verified.');
        if (res.status === 401) { clearVerification(); setSession(null); }
      }
    } catch { setError('Could not connect. Try again.'); }
    finally { setBusy(''); }
  }

  async function resend() {
    if (busy || seconds > 0 || !session) return;
    setBusy('resend');
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationToken: session.verificationToken })
      });
      const data = await res.json();
      if (res.status === 401) {
        clearVerification();
        setSession(null);
        setError(data.message);
        return;
      }
      const updated = saveVerification({ ...session, ...data });
      setSession(updated);
      setNow(Date.now());
      if (res.ok && data.delivered) {
        setCode('');
        setMessage('A new code has been sent. Check your inbox.');
      } else setError(data.message || 'Could not resend the code.');
    } catch { setError('Could not connect. Try again.'); }
    finally { setBusy(''); }
  }

  if (!session) return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Verify email</h2>
        <p>{error || 'Your verification session is unavailable. Log in to request a code.'}</p>
        <Link className="btn" to="/login">Go to login</Link>
      </div>
    </div>
  );

  return (
    <div className="auth-container">
      <form onSubmit={verify} className="auth-form">
        <span className="otp-mark" aria-hidden="true">✉</span>
        <h2>Verify your email</h2>
        <p>Enter the 6-digit code sent to <strong className="otp-email">{session.email}</strong>. Codes expire in 5 minutes.</p>
        {session.message && !message && !error && <p role="status" className={session.delivered ? 'auth-success' : 'auth-error'}>{session.message}</p>}
        <label className="otp-label" htmlFor="otp">Verification code</label>
        <input id="otp" className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code"
          placeholder="000000" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} required />
        {error && <p role="alert" className="auth-error">{error}</p>}
        {message && <p role="status" className="auth-success">{message}</p>}
        <button type="submit" className="btn" disabled={Boolean(busy) || code.length !== 6}>{busy === 'verify' ? 'Verifying…' : 'Verify email'}</button>
        <button type="button" className="otp-resend" disabled={Boolean(busy) || seconds > 0} onClick={resend}>
          {busy === 'resend' ? 'Sending…' : seconds > 0 ? `Resend code in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'Resend code'}
        </button>
        <p><Link to="/login" onClick={clearVerification}>Back to login</Link></p>
      </form>
    </div>
  );
};
export default VerifyEmail;
