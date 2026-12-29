const Order = require('../model/Order');

const Product = require('../model/Product');
const mongoose = require('mongoose');
const crypto = require('crypto');

// Create a new order
const createOrder = async (req, res) => {
    try {
        const { items, address, demo } = req.body;
        if (demo !== true || process.env.DEMO_MODE === 'false') {
            return res.status(400).json({ message: 'Only demo orders are supported. No real payment is processed.' });
        }
        const fields = ['fullName', 'street', 'city', 'state', 'zipCode', 'country'];
        if (!Array.isArray(items) || !items.length || items.length > 50 || !address ||
            fields.some((key) => typeof address[key] !== 'string' || !address[key].trim() || address[key].length > 200)) {
            return res.status(400).json({ message: 'Invalid order items or shipping details' });
        }
        const safeItems = [];
        const quantities = new Map();
        for (const item of items) {
            const id = item?.productId;
            const quantity = Number(item?.quantity ?? item?.qty);
            if (!mongoose.isValidObjectId(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
                return res.status(400).json({ message: 'Invalid product or quantity' });
            }
            quantities.set(String(id), (quantities.get(String(id)) || 0) + quantity);
        }
        for (const [productId, quantity] of quantities) {
            const product = await Product.findById(productId);
            if (!product || quantity > product.stock) {
                return res.status(400).json({ message: 'A product is unavailable or exceeds stock' });
            }
            safeItems.push({ productId, quantity, price: product.price });
        }
        const totalPrice = Math.round(safeItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
        const savedOrder = await Order.create({
            user: req.user._id,
            items: safeItems,
            totalPrice,
            address: Object.fromEntries(fields.map(key => [key, address[key].trim()])),
            paymentId: 'demo_' + crypto.randomUUID()
        });
        res.status(201).json({ message: 'Demo order created; no payment collected', order: savedOrder });
    } catch (error) {
        console.error('Create Order Error:', error.message);
        res.status(500).json({ message: 'Could not create order' });
    }
};

const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate('items.productId', 'name price');

        res.status(200).json(orders);

    } catch (error) {
        console.error('Get Orders Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'name email')
            .populate('items.productId', 'name price');

        res.status(200).json(orders);

    } catch (error) {
        console.error('Get Orders Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = req.body.status || order.status;

        const updatedOrder = await order.save();

        res.status(200).json(updatedOrder);

    } catch (error) {
        console.error('Update Order Status Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createOrder,
    myOrders,
    getOrders,
    updateOrderStatus
};