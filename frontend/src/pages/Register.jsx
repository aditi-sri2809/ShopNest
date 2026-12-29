import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { saveVerification } from '../utils/verificationSession';
import '../styles/auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (res.ok && data.requiresVerification) {
        saveVerification(data);
        navigate('/verify-email');
      } else {
        setError(data.message || 'Registration failed. Please try again.');
      }
    } catch {
      setError('Could not reach ShopNest. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Create account</h2>
        <p>Use a valid email to receive your verification code. ShopNest is a portfolio demo; no payment is collected.</p>
        <input aria-label="Full name" type="text" placeholder="Full Name" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} required />
        <input aria-label="Email" type="email" placeholder="Email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input aria-label="Password" type="password" placeholder="Password (at least 8 characters)" autoComplete="new-password" minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p role="alert" className="auth-error">{error}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Sending verification code…' : 'Register'}</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
};
export default Register;
