const mongoose = require("mongoose");

// OTP codes are kept in the database, so a restart does not lose them.
const otpSchema = new mongoose.Schema({
    email: { type: String, unique: true },
    otp: String,
    expiresAt: Date,
    attempts: { type: Number, default: 0 }
});

module.exports = mongoose.model("Otp", otpSchema);
