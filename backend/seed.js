require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const seedProducts = require('./utils/seedProducts');
(async () => {
    try { await connectDB(); await seedProducts(); console.log('Demo products seeded.'); }
    catch (err) { console.error('Seeding failed:', err.message); process.exitCode = 1; }
    finally { await mongoose.disconnect(); }
})();
