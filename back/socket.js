const { Server } = require('socket.io');

let io = null;

function setupSocket(server) {
    io = new Server(server, {
        cors: { origin: '*' }
    });

    io.on('connection', (socket) => {
        // Every user joins a room with their own user id.
        socket.on('register', (userId) => {
            if (userId) {
                socket.join(String(userId));
            }
        });
    });

    return io;
}

function getIo() {
    return io;
}

module.exports = { setupSocket, getIo };
