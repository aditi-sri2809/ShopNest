const User = require('../model/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { takeLimit } = require('../utils/authThrottle');
const { OTP_TTL_MS, MAX_ATTEMPTS, MAX_SENDS_PER_HOUR, generateOtp, hashOtp, matchesOtp, retrySeconds } = require('../utils/otp');

const ISSUER = 'shopnest';
const ACCESS_AUDIENCE = 'shopnest-api';
const VERIFY_AUDIENCE = 'shopnest-email-verification';
const HOUR_MS = 60 * 60 * 1000;
const OTP_FIELDS = '+verificationOtpHash +verificationOtpNonce +verificationOtpExpiresAt +verificationOtpAttempts +verificationOtpSentAt +verificationOtpWindowStart +verificationOtpSendCount';
const OTP_CLEAR = { verificationOtpHash: '', verificationOtpNonce: '', verificationOtpExpiresAt: '', verificationOtpAttempts: '', verificationOtpSentAt: '', verificationOtpWindowStart: '', verificationOtpSendCount: '' };

const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const validEmail = email => email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/i.test(email);
const available = () => Boolean(process.env.JWT_SECRET);
const accessResponse = user => ({
    _id: user._id, name: user.name, email: user.email, role: user.role, verified: true,
    token: jwt.sign({ id: user._id.toString(), purpose: 'access' }, process.env.JWT_SECRET,
        { issuer: ISSUER, audience: ACCESS_AUDIENCE, algorithm: 'HS256', expiresIn: '30d' })
});
const verificationToken = user => jwt.sign({ id: user._id.toString(), purpose: 'email-verification' }, process.env.JWT_SECRET,
    { issuer: ISSUER, audience: VERIFY_AUDIENCE, algorithm: 'HS256', expiresIn: '30m' });
const readChallenge = token => {
    if (typeof token !== 'string') return null;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: ISSUER, audience: VERIFY_AUDIENCE, algorithms: ['HS256']
        });
        return decoded.purpose === 'email-verification' && /^[a-f0-9]{24}$/i.test(decoded.id) ? decoded.id : null;
    } catch { return null; }
};

async function issueOtp(userId) {
    if (!sendEmail.isConfigured()) return { delivered: false, retryAfter: 0, message: 'Email delivery is not configured. Please try again later.' };
    const user = await User.findById(userId).select(OTP_FIELDS);
    if (!user || user.verified) return { delivered: false, retryAfter: 0, message: 'Account already verified. Please log in.' };

    const now = Date.now();
    const delay = retrySeconds(user.verificationOtpSentAt, now);
    if (delay) return { delivered: false, retryAfter: delay, message: 'A code was recently requested. Check your inbox or resend after the countdown.' };
    const recentWindow = user.verificationOtpWindowStart && now - user.verificationOtpWindowStart.getTime() < HOUR_MS;
    const sendCount = recentWindow ? (user.verificationOtpSendCount || 0) : 0;
    if (sendCount >= MAX_SENDS_PER_HOUR) return { delivered: false, retryAfter: Math.max(1, Math.ceil((user.verificationOtpWindowStart.getTime() + HOUR_MS - now) / 1000)), message: 'OTP limit reached. Please wait before requesting another code.' };

    // Cap total mail usage as well as per-account limits.
    if (!await takeLimit('mail-hour', HOUR_MS, 60) || !await takeLimit('mail-day', 24 * HOUR_MS, 180)) {
        return { delivered: false, retryAfter: 3600, message: 'Email request limit reached. Please try again later.' };
    }

    const code = generateOtp();
    const nonce = crypto.randomUUID();
    const otpHash = hashOtp(process.env.JWT_SECRET, userId.toString(), nonce, code);
    const issued = await User.findOneAndUpdate({
        _id: userId, verified: { $ne: true },
        verificationOtpSentAt: user.verificationOtpSentAt || null
    }, { $set: {
        verificationOtpHash: otpHash,
        verificationOtpNonce: nonce,
        verificationOtpExpiresAt: new Date(now + OTP_TTL_MS),
        verificationOtpAttempts: 0,
        verificationOtpSentAt: new Date(now),
        verificationOtpWindowStart: recentWindow ? user.verificationOtpWindowStart : new Date(now),
        verificationOtpSendCount: sendCount + 1
    } }, { new: true });
    if (!issued) return { delivered: false, retryAfter: 60, message: 'Another code request is in progress. Please wait.' };
    try {
        await sendEmail(user.email, 'ShopNest email verification code',
            `Your ShopNest verification code is ${code}. It expires in 5 minutes. Do not share this code. If you did not request it, ignore this email.`);
        return { delivered: true, retryAfter: 60, message: 'Verification code sent. Check your inbox (including spam).' };
    } catch {
        // Never pretend the email was delivered. Invalidate the unsent OTP.
        await User.updateOne({ _id: userId, verificationOtpNonce: nonce }, { $unset: { verificationOtpHash: '', verificationOtpNonce: '', verificationOtpExpiresAt: '' } });
        console.error('ShopNest OTP email delivery failed');
        return { delivered: false, retryAfter: 60, message: 'We could not send the code. Try resending in one minute.' };
    }
}

async function verificationResponse(user) {
    const status = await issueOtp(user._id);
    return { requiresVerification: true, email: user.email, verificationToken: verificationToken(user), ...status };
}

const registerUser = async (req, res) => {
    const { name, email: rawEmail, password } = req.body || {};
    if (!available() || !sendEmail.isConfigured()) return res.status(503).json({ message: 'Registration is temporarily unavailable because email delivery is not configured.' });
    const email = normalizeEmail(rawEmail);
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 || !validEmail(email) ||
        typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ message: 'Enter a valid name and email, and a password of at least 8 characters (max 72 bytes).' });
    }
    try {
        const existing = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
        if (existing) return res.status(409).json({ message: 'An account already exists. Log in to continue or verify your email.' });
        const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 12) });
        return res.status(201).json(await verificationResponse(user));
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'An account already exists. Please log in.' });
        console.error('Registration failed');
        return res.status(500).json({ message: 'Could not register. Please try again.' });
    }
};

const loginUser = async (req, res) => {
    if (!available()) return res.status(503).json({ message: 'Authentication is not configured.' });
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (!validEmail(email) || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(401).json({ message: 'Invalid email or password.' });
    }
    try {
        const user = await User.findOne({ email }).collation({ locale: 'en', strength: 2 }).select('+password');
        if (!user || !await bcrypt.compare(password, user.password)) return res.status(401).json({ message: 'Invalid email or password.' });
        if (!user.verified) return res.status(202).json(await verificationResponse(user));
        return res.json(accessResponse(user));
    } catch {
        console.error('Login failed');
        return res.status(500).json({ message: 'Could not log in. Please try again.' });
    }
};

const verifyEmail = async (req, res) => {
    const userId = readChallenge(req.body?.verificationToken);
    const code = req.body?.code;
    if (!userId) return res.status(401).json({ message: 'Your verification session expired. Log in again to request a new code.' });
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return res.status(400).json({ message: 'Enter the 6-digit code.' });
    try {
        const user = await User.findById(userId).select(OTP_FIELDS);
        if (!user || user.verified) return res.status(409).json({ message: 'This account is already verified or unavailable. Please log in.' });
        if (!user.verificationOtpHash || !user.verificationOtpNonce || !user.verificationOtpExpiresAt || user.verificationOtpExpiresAt.getTime() <= Date.now()) {
            return res.status(400).json({ message: 'Code expired or unavailable. Request a new code.' });
        }
        if (user.verificationOtpAttempts >= MAX_ATTEMPTS) return res.status(429).json({ message: 'Too many incorrect attempts. Request a new code.' });
        const check = {
            _id: userId, verified: { $ne: true }, verificationOtpNonce: user.verificationOtpNonce,
            verificationOtpExpiresAt: { $gt: new Date() }, verificationOtpAttempts: { $lt: MAX_ATTEMPTS }
        };
        const candidate = hashOtp(process.env.JWT_SECRET, userId, user.verificationOtpNonce, code);
        if (!matchesOtp(user.verificationOtpHash, candidate)) {
            await User.updateOne(check, { $inc: { verificationOtpAttempts: 1 } });
            return res.status(400).json({ message: 'Incorrect code. Try again or request a new code.' });
        }
        const verified = await User.findOneAndUpdate({ ...check, verificationOtpHash: candidate }, {
            $set: { verified: true, verifiedAt: new Date() },
            $unset: OTP_CLEAR
        }, { new: true });
        if (!verified) return res.status(400).json({ message: 'Code is no longer valid. Please log in or request another code.' });
        return res.json(accessResponse(verified));
    } catch {
        console.error('Email verification failed');
        return res.status(500).json({ message: 'Could not verify your email. Please try again.' });
    }
};

const resendOtp = async (req, res) => {
    const userId = readChallenge(req.body?.verificationToken);
    if (!userId) return res.status(401).json({ message: 'Your verification session expired. Please log in again.' });
    try {
        const result = await issueOtp(userId);
        return res.status(result.delivered ? 200 : 429).json(result);
    } catch {
        console.error('OTP resend failed');
        return res.status(503).json({ message: 'Could not resend the code. Please try again.' });
    }
};

const getUsers = async (req, res) => {
    try {
        return res.json(await User.find({}).select('name email role verified createdAt'));
    } catch {
        return res.status(500).json({ message: 'Server error' });
    }
};
module.exports = { registerUser, loginUser, verifyEmail, resendOtp, getUsers };
