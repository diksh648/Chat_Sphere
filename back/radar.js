const express = require('express');
const router = express.Router();
const User = require('./user');



router.get('/radar/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('username');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            username: user.username
        });

    } catch (error) {
        res.status(400).json({
            message: 'Invalid user ID'
        });
    }
});
module.exports=router;