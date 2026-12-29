const express = require('express');
const { createOrder, verifyPayment } = require('../controllers/paymentController');
const router = express.Router();

router.post("/order", createOrder);
router.options("/verify" , verifyPayment);
module.exports = router;