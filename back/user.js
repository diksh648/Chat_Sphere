const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
     resetTokenHash: String,
     resetTokenExpires: Date
});

module.exports = mongoose.model("User", userSchema);