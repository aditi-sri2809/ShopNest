const Order = require('../model/Order');
const User = require('../model/User');
const Product = require('../model/Product');

const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({});
        const totalOrders = await Order.countDocuments({});
        const totalProducts = await Product.countDocuments({});
        const orders = await Order.find({});
        const totalRevenueData = await Order.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: "$totalPrice" }
                }
            }
        ]);
        const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);
        res.status(200).json({
            totalUsers,
            totalOrders,
            totalProducts,
            totalRevenue: totalRevenueData[0] ? totalRevenueData[0].total : 0
        });
    } catch (error) {
        console.error('Get Admin Stats Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getAdminStats };