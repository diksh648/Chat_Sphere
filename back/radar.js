const express = require('express');
const router = express.Router();
const User = require('./user');

// Registered users only: radar data comes from the database.
const NEARBY_TIME = 60 * 1000;

// Own account name and uuid.
router.get('/radar/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('username uuid');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            username: user.username,
            uuid: user.uuid
        });

    } catch (error) {
        res.status(400).json({
            message: 'Invalid user ID'
        });
    }
});

// Radar on: this user is visible for other users.
router.post('/radar/on/:id', async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.params.id, {
            radarOn: true,
            lastSeen: Date.now()
        });

        res.json({ message: 'Radar on' });
    } catch (error) {
        res.status(400).json({ message: 'Invalid user ID' });
    }
});

// Radar off: this user is hidden.
router.post('/radar/off/:id', async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.params.id, {
            radarOn: false
        });

        res.json({ message: 'Radar off' });
    } catch (error) {
        res.status(400).json({ message: 'Invalid user ID' });
    }
});

// Nearby registered users with radar on. Self is not included.
router.get('/radar/nearby/:id', async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.params.id, {
            lastSeen: Date.now()
        });

        const users = await User.find({
            _id: { $ne: req.params.id },
            radarOn: true,
            lastSeen: { $gt: new Date(Date.now() - NEARBY_TIME) }
        }).select('username uuid');

        res.json(users);
    } catch (error) {
        res.status(400).json({ message: 'Invalid user ID' });
    }
});

module.exports = router;
