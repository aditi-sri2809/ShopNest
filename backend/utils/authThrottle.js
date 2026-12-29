const crypto = require('crypto');
const AuthThrottle = require('../model/AuthThrottle');

// Fixed-window counters live in MongoDB so limits survive serverless cold starts.
async function takeLimit(key, windowMs, max) {
    const start = Math.floor(Date.now() / windowMs) * windowMs;
    const id = crypto.createHash('sha256').update(`shopnest:${key}:${start}`).digest('hex');
    const filter = { _id: id };
    const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(start + windowMs) } };
    let doc;
    try {
        doc = await AuthThrottle.findOneAndUpdate(filter, update, { upsert: true, new: true, setDefaultsOnInsert: false });
    } catch (error) {
        if (error.code !== 11000) throw error;
        doc = await AuthThrottle.findOneAndUpdate(filter, { $inc: { count: 1 } }, { new: true });
    }
    return Boolean(doc && doc.count <= max);
}

const requesterKey = (req) => {
    const ip = process.env.VERCEL
        ? ((String(req.get('x-vercel-forwarded-for') || req.ip || '')).split(',')[0].trim())
        : String(req.ip || 'unknown');
    return crypto.createHmac('sha256', process.env.JWT_SECRET || 'shopnest-local-throttle').update(ip).digest('hex');
};

const rateLimit = (action, windowMs, max) => async (req, res, next) => {
    try {
        if (!await takeLimit(`${action}:${requesterKey(req)}`, windowMs, max)) {
            return res.status(429).json({ message: 'Too many requests. Please wait and try again.' });
        }
        next();
    } catch {
        res.status(503).json({ message: 'Authentication is temporarily unavailable. Please try again.' });
    }
};

module.exports = { takeLimit, rateLimit };
