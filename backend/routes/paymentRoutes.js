const express = require('express');
const { createOrder, verifyPayment } = require('../controllers/paymentController');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
router.use(protect);
router.use((req, res, next) => {
    if (!process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test_') || !process.env.RAZORPAY_KEY_SECRET) {
        return res.status(503).json({ message: 'Razorpay test gateway is not configured' });
    }
    next();
});

router.post("/order", createOrder);
router.post("/verify" , verifyPayment);
module.exports = router;