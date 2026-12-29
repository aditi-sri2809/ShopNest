const Product = require('../model/Product');

const products = [
    {
        name: 'Wireless Headphones',
        description: 'Comfortable over-ear headphones with clear, balanced sound.',
        price: 1499,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        category: 'Electronics',
        stock: 25,
        ratings: 4.5,
        numReviews: 12
    },
    {
        name: 'Classic Wristwatch',
        description: 'A minimalist everyday watch with a durable stainless-steel case.',
        price: 1999,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        category: 'Accessories',
        stock: 18,
        ratings: 4.7,
        numReviews: 8
    },
    {
        name: 'Running Sneakers',
        description: 'Lightweight sneakers designed for comfortable daily runs.',
        price: 2499,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        category: 'Footwear',
        stock: 30,
        ratings: 4.3,
        numReviews: 15
    },
    {
        name: 'Digital Camera',
        description: 'A compact camera for capturing everyday moments.',
        price: 19999,
        imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
        category: 'Electronics',
        stock: 10,
        ratings: 4.8,
        numReviews: 6
    }
];

const originalPrices = { 'Wireless Headphones': 79.99, 'Classic Wristwatch': 119.99, 'Running Sneakers': 64.5, 'Digital Camera': 349.99 };

async function seedProducts() {
    for (const product of products) {
        await Product.updateOne({ name: product.name }, { $setOnInsert: product }, { upsert: true, runValidators: true });
        // Migrate only unchanged original seed records; preserve manually edited products and existing orders.
        await Product.updateOne({ name: product.name, description: product.description, imageUrl: product.imageUrl, price: originalPrices[product.name] }, { $set: { price: product.price } });
    }
}
module.exports = seedProducts;
