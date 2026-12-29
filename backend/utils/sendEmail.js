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
    try {
        return await transporter.sendMail({
        from: { name: 'ShopNest', address: process.env.EMAIL_USER.trim() },
        to,
        subject,
        text
        });
    } catch (error) {
        // Log only a fixed diagnostic category, never credentials or mail content.
        const category = !isConfigured() ? 'NOT_CONFIGURED' : ['EAUTH', 'ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'EENVELOPE', 'EMESSAGE', 'EPROTOCOL', 'ETLS', 'ECONNREFUSED', 'ENETUNREACH', 'ENOTFOUND', 'EAI_AGAIN'].includes(error?.code) ? error.code : 'UNKNOWN';
        const smtpStatus = Number.isInteger(error?.responseCode) && error.responseCode >= 400 && error.responseCode <= 599 ? error.responseCode : 'none';
        console.error(`ShopNest SMTP diagnostic: ${category}, SMTP status ${smtpStatus}`);
        throw error;
    }
}
sendEmail.isConfigured = isConfigured;
module.exports = sendEmail;
