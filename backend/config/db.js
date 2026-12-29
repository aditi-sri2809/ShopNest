const mongoose = require('mongoose');

let connection;
const connectDB = async () => {
    if (mongoose.connection.readyState === 1 && connection) return connection;
    if (mongoose.connection.readyState === 0) connection = undefined;
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) throw new Error('MongoDB connection is not configured');
    if (!connection) {
        connection = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
            .then(async () => {
                if (process.env.SEED_DEMO_PRODUCTS === 'true') await require('../utils/seedProducts')();
                return mongoose.connection;
            })
            .catch((err) => { connection = undefined; throw err; });
    }
    return connection;
};
module.exports = connectDB;
