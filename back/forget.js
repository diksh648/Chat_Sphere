const express = require('express');
const router = express.Router();

const User = require('./user');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});
router.post("/forget", async (req, res) => {
   
    try{
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(404).json({ message: " Invalid User" });
    }
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash=crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetTokenExpires=Date.now() + 3600000;
    await user.save();
    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`;
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Password Reset',
        text: `You requested a password reset. Click the link to reset your password: ${resetLink}`
    });
    res.json({ message: 'Password reset email sent' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to send password reset email' });
    }
});
router.get('/verify-reset-token', async (req, res) => {
    try {
        const { token } = req.query;

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetTokenHash: hashedToken,
            resetTokenExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired link"
            });
        }

        res.json({ message: "Verified successfully" });

    } catch (error) {
        res.status(500).json({ message: "Verification failed" });
    }
});
router.post('/reset-password', async (req, res) => {
    try {
        const { token, password } = req.body;

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetTokenHash: hashedToken,
            resetTokenExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired link"
            });
        }

        if (password.length !== 12) {
            return res.status(400).json({
                message: "Password must be exactly 12 characters"
            });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetTokenHash = undefined;
        user.resetTokenExpires = undefined;

        await user.save();

        res.json({ message: "Password updated successfully" });

    } catch (error) {
        res.status(500).json({
            message: "Password update failed"
        });
    }
});

module.exports = router;
 

