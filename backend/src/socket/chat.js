export const initChat = (io) => {
  const nsp = io.of('/chat');
  nsp.on('connection', (socket) => {
    // client should emit { room: 'conversationId' }
    socket.on('join', ({ room }) => {
      if (room) socket.join(room);
    });

    socket.on('message', ({ room, message, from }) => {
      if (!room || !message) return;
      const payload = { room, message, from, at: new Date().toISOString() };
      nsp.to(room).emit('message', payload);
    });

    socket.on('disconnect', () => {});
  });
};
