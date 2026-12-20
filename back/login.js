const express=require('express');   
const router = express.Router();

const User = require('./user');
const bcrypt = require('bcrypt');

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("Login email:", email);

        const existingUser = await User.findOne({ email });

        console.log("User found:", !!existingUser);

        if (!existingUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            existingUser.password
        );

        console.log("Password valid:", isPasswordValid);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        res.json({
            message: "Login successful",
             userId: existingUser._id,
            username: existingUser.username,
            email: existingUser.email
            
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
});
module.exports=router;