const jwt = require('jsonwebtoken');
const User = require('../model/User');

const protect = async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized, no token' });
    try {
        const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
            algorithms: ['HS256'], issuer: 'shopnest', audience: 'shopnest-api'
        });
        if (decoded.purpose !== 'access') return res.status(401).json({ message: 'Not authorized' });
        const user = await User.findById(decoded.id);
        if (!user || !user.verified) return res.status(401).json({ message: 'Please log in and verify your email.' });
        req.user = user;
        return next();
    } catch {
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
};
module.exports = { protect };
