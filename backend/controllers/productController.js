
const Product = require("../model/Product");
const cloudinary = require("../config/cloudinary");
const uploadImage = (file) => new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ resource_type: "image", folder: "shopnest" }, (error, result) => error ? reject(error) : resolve(result)).end(file.buffer);
});

// Get all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.status(200).json(products);
    } catch (error) {
        console.error("Get Products Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Get product by ID
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);
    } catch (error) {
        console.error("Get Product Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Create new product
const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        let imageUrl = "";

        if (req.file) {
            const result = await uploadImage(req.file);
            imageUrl = result.secure_url;
        }

        const product = new Product({
            name,
            description,
            price,
            imageUrl,
            category,
            stock
        });

        const savedProduct = await product.save();

        res.status(201).json(savedProduct);

    } catch (error) {
        console.error("Create Product Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Update product
const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        product.name = name ?? product.name;
        product.description = description ?? product.description;
        product.price = price ?? product.price;
        product.category = category ?? product.category;
        product.stock = stock ?? product.stock;

        if (req.file) {
            const result = await uploadImage(req.file);
            product.imageUrl = result.secure_url;
        }

        const updatedProduct = await product.save();

        res.status(200).json(updatedProduct);

    } catch (error) {
        console.error("Update Product Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// Delete product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        await product.deleteOne();

        res.status(200).json({
            message: "Product removed successfully"
        });

    } catch (error) {
        console.error("Delete Product Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
