const nodemailer = require('nodemailer');

const isConfigured = () => Boolean(process.env.EMAIL_USER?.trim() && process.env.EMAIL_PASS?.trim());

async function sendEmail(to, subject, text) {
    if (!isConfigured()) throw new Error('Email delivery is not configured');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER.trim(), pass: process.env.EMAIL_PASS.replace(/\s/g, '') },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000
    });
    // Do not log the message, OTP, SMTP credentials, or SMTP error payload.
    return transporter.sendMail({
        from: { name: 'ShopNest', address: process.env.EMAIL_USER.trim() },
        to,
        subject,
        text
    });
}
sendEmail.isConfigured = isConfigured;
module.exports = sendEmail;
