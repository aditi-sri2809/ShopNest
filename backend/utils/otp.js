const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_DELAY_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 5;

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();
const hashOtp = (secret, userId, nonce, code) =>
    crypto.createHmac('sha256', secret)
        .update(`shopnest-email-otp:${userId}:${nonce}:${code}`)
        .digest('hex');
const matchesOtp = (expected, actual) => {
    if (typeof expected !== 'string' || typeof actual !== 'string' ||
        !/^[a-f0-9]{64}$/.test(expected) || !/^[a-f0-9]{64}$/.test(actual)) return false;
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(actual, 'hex'));
};
const retrySeconds = (sentAt, now = Date.now()) =>
    sentAt ? Math.max(0, Math.ceil((new Date(sentAt).getTime() + RESEND_DELAY_MS - now) / 1000)) : 0;

module.exports = { OTP_TTL_MS, RESEND_DELAY_MS, MAX_ATTEMPTS, MAX_SENDS_PER_HOUR, generateOtp, hashOtp, matchesOtp, retrySeconds };
