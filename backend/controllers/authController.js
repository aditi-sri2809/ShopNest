const User = require('../model/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
};

// Register a User
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is not configured' });
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string' || !name.trim() || !email.includes('@') || password.length < 6 || password.length > 72) return res.status(400).json({ message: 'Provide a name, email, and password between 6 and 72 characters' });

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        if (user) {
            const otp = Math.floor(
                100000 + Math.random() * 900000
            ).toString();

            const message = `Welcome to Ecommerce, ${name}! Thank you for registering with us. Your one time password is ${otp}`;

            await sendEmail(
                email,
                'Welcome to E-commerce. Your OTP for registration',
                message
            );

            return res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            return res.status(400).json({
                message: 'Invalid data'
            });
        }

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// Login User
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is not configured' });

    try {
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// Get All Users
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');

        return res.json(users);

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// Export Controllers
module.exports = {
    registerUser,
    loginUser,
    getUsers
};