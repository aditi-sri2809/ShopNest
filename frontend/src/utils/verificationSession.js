const KEY = 'shopnest-email-verification';
export function saveVerification(data) {
  const session = {
    email: data.email,
    verificationToken: data.verificationToken,
    message: data.message,
    delivered: Boolean(data.delivered),
    resendAt: Date.now() + Math.max(0, Number(data.retryAfter || 0)) * 1000
  };
  sessionStorage.setItem(KEY, JSON.stringify(session));
  return session;
}
export function readVerification() {
  try {
    const session = JSON.parse(sessionStorage.getItem(KEY));
    return session && typeof session.verificationToken === 'string' && typeof session.email === 'string' ? session : null;
  } catch { return null; }
}
export function clearVerification() { sessionStorage.removeItem(KEY); }
