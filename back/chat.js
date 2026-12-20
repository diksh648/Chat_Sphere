const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const User = require('./user');
const { getIo } = require('./socket');

// One friend request from one user to one user.
const requestSchema = new mongoose.Schema({
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

// One chat message between two users.
const messageSchema = new mongoose.Schema({
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
});

const Request = mongoose.model('Request', requestSchema);
const Message = mongoose.model('Message', messageSchema);

// Send a friend request.
router.post('/request/send', async (req, res) => {
    try {
        const { from, to } = req.body;

        if (!from || !to) {
            return res.status(400).json({ message: 'Missing user id' });
        }

        if (String(from) === String(to)) {
            return res.status(400).json({ message: 'You cannot add yourself' });
        }

        const existing = await Request.findOne({ from, to });
        if (existing) {
            return res.status(409).json({
                message: existing.status === 'accepted'
                    ? 'Already friends'
                    : 'Request already sent'
            });
        }

        const request = await Request.create({ from, to, status: 'pending' });
        const sender = await User.findById(from).select('username');

        const io = getIo();
        if (io) {
            io.to(String(to)).emit('request:new', {
                requestId: request._id,
                from: from,
                username: sender ? sender.username : 'Someone'
            });
        }

        res.json({ message: 'Request sent', requestId: request._id });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Request failed' });
    }
});

// Requests that wait for this user.
router.get('/request/pending/:userId', async (req, res) => {
    try {
        const list = await Request.find({
            to: req.params.userId,
            status: 'pending'
        }).populate('from', 'username uuid');

        res.json(list);
    } catch (error) {
        res.status(500).json({ message: 'Could not load requests' });
    }
});

// Accept a request. The two users become friends.
router.post('/request/accept', async (req, res) => {
    try {
        const { requestId } = req.body;

        const request = await Request.findById(requestId);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        request.status = 'accepted';
        await request.save();

        const accepter = await User.findById(request.to).select('username');

        const io = getIo();
        if (io) {
            io.to(String(request.from)).emit('request:accepted', {
                userId: request.to,
                username: accepter ? accepter.username : 'Someone'
            });
        }

        res.json({ message: 'Request accepted' });

    } catch (error) {
        res.status(500).json({ message: 'Accept failed' });
    }
});

// Accepted friends of this user.
router.get('/friends/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        const list = await Request.find({
            status: 'accepted',
            $or: [{ from: userId }, { to: userId }]
        })
            .populate('from', 'username uuid')
            .populate('to', 'username uuid');

        const friends = list.map((item) => {
            const other = String(item.from._id) === String(userId)
                ? item.to
                : item.from;

            return {
                _id: other._id,
                username: other.username,
                uuid: other.uuid
            };
        });

        res.json(friends);
    } catch (error) {
        res.status(500).json({ message: 'Could not load friends' });
    }
});

// All messages between two users.
router.get('/messages/:userId/:friendId', async (req, res) => {
    try {
        const { userId, friendId } = req.params;

        const list = await Message.find({
            $or: [
                { from: userId, to: friendId },
                { from: friendId, to: userId }
            ]
        }).sort({ createdAt: 1 });

        res.json(list);
    } catch (error) {
        res.status(500).json({ message: 'Could not load messages' });
    }
});

// Send a message to a friend.
router.post('/messages', async (req, res) => {
    try {
        const { from, to, text } = req.body;

        if (!from || !to || !text) {
            return res.status(400).json({ message: 'Missing message data' });
        }

        const message = await Message.create({ from, to, text });

        const io = getIo();
        if (io) {
            io.to(String(to)).emit('message:new', message);
        }

        res.json(message);
    } catch (error) {
        res.status(500).json({ message: 'Message not sent' });
    }
});

module.exports = router;
