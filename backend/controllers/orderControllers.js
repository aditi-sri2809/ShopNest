const Order = require('../model/Order');

const sendEmail = require('../utils/sendEmail');

// Create a new order
const createOrder = async (req, res) => {
    try {
        const { items, totalPrice, address, paymentId } = req.body;

        if (!items || !totalPrice || !address || !paymentId) {
            return res.status(400).json({ message: 'Invalid order data' });
        }
        else {
            const order = new Order({
                user: req.user._id,
                items,
                totalPrice,
                address,
                paymentId
            });

            const savedOrder = await order.save();

            // Send email notification to the user
            const message = `Dear ${req.user.name},\n\nYour order has been successfully placed. Your order ID is ${savedOrder._id}.\n\nThank you for shopping with us!\n\nBest regards,\nE-commerce Team`;

            await sendEmail(
                req.user.email,
                'Order Confirmation',
                message
            );

            res.status(201).json({
                message: 'Order created successfully',
                order: savedOrder
            });
        }
    } catch (error) {
        console.error('Create Order Error:', error.message);
        res.status(500).json({ message: 'Server error' });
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