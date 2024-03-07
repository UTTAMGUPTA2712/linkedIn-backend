const users = {};

exports.connect_to_socket = (server) => {
    const io = require('socket.io')(server);
    console.log('Socket server started');
    io.on('connection', (socket) => {
        console.log('A user connected');
        users[socket.id] = socket;
        // Handle events
        socket.on('event', (data) => {
            console.log('Received event:', data);
            // Handle event logic here
        });

        // Emit events
        socket.emit('event', { message: 'Hello, client!' });

        // Disconnect event
        socket.on('disconnect', () => {
            console.log('A user disconnected');
        });
    });

    io.on('disconnect', (socket) => {
        console.log('A user disconnected');
        delete users[socket.id];
    });

    return io;
}