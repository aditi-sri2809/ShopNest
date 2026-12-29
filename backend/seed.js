require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./model/Product');

const products = [
    {
        name: 'Wireless Headphones',
        description: 'Comfortable over-ear headphones with clear, balanced sound.',
        price: 79.99,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        category: 'Electronics',
        stock: 25,
        ratings: 4.5,
        numReviews: 12
    },
    {
        name: 'Classic Wristwatch',
        description: 'A minimalist everyday watch with a durable stainless-steel case.',
        price: 119.99,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        category: 'Accessories',
        stock: 18,
        ratings: 4.7,
        numReviews: 8
    },
    {
        name: 'Running Sneakers',
        description: 'Lightweight sneakers designed for comfortable daily runs.',
        price: 64.5,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        category: 'Footwear',
        stock: 30,
        ratings: 4.3,
        numReviews: 15
    },
    {
        name: 'Digital Camera',
        description: 'A compact camera for capturing everyday moments.',
        price: 349.99,
        imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
        category: 'Electronics',
        stock: 10,
        ratings: 4.8,
        numReviews: 6
    }
];

const seed = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not set. Add it to backend/.env before running the seeder.');
    }

    await connectDB();

    try {
        for (const product of products) {
            await Product.updateOne(
                { name: product.name },
                { $set: product },
                { upsert: true, runValidators: true }
            );
        }

        console.log(`Seeded ${products.length} products.`);
    } finally {
        await mongoose.disconnect();
    }
};

seed().catch((error) => {
    console.error('Database seeding failed:', error.message);
    process.exitCode = 1;
});