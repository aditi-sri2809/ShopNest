const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    verified: { type: Boolean, default: false },
    verifiedAt: Date,
    verificationOtpHash: { type: String, select: false },
    verificationOtpNonce: { type: String, select: false },
    verificationOtpExpiresAt: { type: Date, select: false },
    verificationOtpAttempts: { type: Number, default: 0, select: false },
    verificationOtpSentAt: { type: Date, select: false },
    verificationOtpWindowStart: { type: Date, select: false },
    verificationOtpSendCount: { type: Number, default: 0, select: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
