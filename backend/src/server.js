const io = require('socket.io')(3000, {
    cors: {
        origin: ["http://localhost:5173"]
    }
});

io.on('connection', (socket) => {
    console.log('a user connected');
    console.log(socket.id)

    socket.on('move', (moveNotation, room) => {
        // socket.to(room).emit('received-move', moveNotation)
        socket.broadcast.emit('received-move', moveNotation)
        console.log(moveNotation)
    })
});