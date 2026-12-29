require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
    res.send('Shopnest backend is working properly!');
});
app.get('/api/health', async (req, res) => {
    try {
        await connectDB();
        res.json({ status: 'ok', database: 'connected' });
    } catch {
        res.status(503).json({ status: 'unavailable', database: 'not connected' });
    }
});
app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error('Database unavailable:', err.message);
        res.status(503).json({ message: 'Database is not available. Please try again later.' });
    }
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found' }));
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    console.error('Request failed:', err.message);
    res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: 'Request could not be processed' });
});
if (require.main === module && !process.env.VERCEL) {
    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}
module.exports = app;
