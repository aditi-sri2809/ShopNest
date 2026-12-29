const express = require('express');
const { registerUser, loginUser, verifyEmail, resendOtp, getUsers } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const { rateLimit } = require('../utils/authThrottle');

const router = express.Router();
router.post('/register', rateLimit('registration', 15 * 60 * 1000, 30), registerUser);
router.post('/login', rateLimit('login', 15 * 60 * 1000, 70), loginUser);
router.post('/verify-email', rateLimit('verify', 15 * 60 * 1000, 70), verifyEmail);
router.post('/resend-otp', rateLimit('resend', 60 * 60 * 1000, 30), resendOtp);
router.get('/users', protect, admin, getUsers);
module.exports = router;
