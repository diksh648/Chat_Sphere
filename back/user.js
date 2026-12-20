const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    uuid: String,
    radarOn: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    resetTokenHash: String,
    resetTokenExpires: Date
});

module.exports = mongoose.model("User", userSchema);
