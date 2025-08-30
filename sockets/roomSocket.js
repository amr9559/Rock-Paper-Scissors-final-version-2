const Room = require('../models/room');
const { nanoid } = require('nanoid');

const emitRoomUpdate = require('../helperFun/emitRoomUpdate');
const decideWinner = require('../helperFun/decideWinner');
module.exports = (io) => {
  io.on('connection', (socket) => {
                  console.log('A user connected: with io.on' + socket.id);
    socket.on('room:create', async ({ name }) => {
                  console.log('>>> Creating room for player:', name);
      const roomId = nanoid(8);
                  console.log('Generated roomId:', roomId);
      const player = { id: nanoid(8), name, socketId: socket.id };
                  console.log('Created player object:', player);
      const room = new Room({ roomId, players: [player], status: 'waiting' });
                  console.log('Saving room to DB:', room);
      await room.save();
      socket.join(roomId);
                  console.log(`Player ${name} joined room ${roomId}`);
      socket.data.playerId = player.id;
                  console.log('Socket data after setting playerId and roomId:', socket.data.playerId);
      socket.data.roomId = roomId;
                  console.log('Socket data after setting roomId:', socket.data.roomId);
      socket.emit('room:created', { roomId, player });
                  console.log('Emitted room:created event to client' + " " + { roomId, player });
      emitRoomUpdate(io, roomId);
                  console.log('Emitted room update to room:', roomId);
    });


    socket.on('room:join', async ({ roomId, name }) => {
                  console.log('>>> Player', name, 'is trying to join room:', roomId);
    const room = await Room.findOne({ roomId: new RegExp(`^${roomId}$`, 'i') });
                  console.log('Queried DB for roomId:', roomId, 'Result:', room);
    if (!room) {
                  console.log('❌ Room not found in DB for roomId:', `"${roomId}"`);
      return socket.emit('room:join_error', { message: 'Room not found' });
    }
                  console.log('✅ Room found in DB:', room.roomId, 'players count:', room.players.length);
    if (room.players.length >= 2) {
                  console.log('❌ Room is full for roomId:', roomId);
    return socket.emit('room:join_error', { message: 'Room is full' });
    }
      // إضافة اللاعب الجديد
    const player = { id: nanoid(8), name, socketId: socket.id };
                  console.log('Created player object for joining player:', player);
    room.players.push(player);
                  console.log('Added player to room. Players now:', room.players);
    room.status = 'ready';
                  console.log('Updated room status to ready');
    await room.save();
                  console.log('Saved updated room to DB');
    socket.join(room.roomId);
                  console.log(`Player ${name} joined room ${room.roomId}`);
    socket.data.playerId = player.id;
                  console.log('Socket data after setting playerId:', socket.data.playerId);
    socket.data.roomId = room.roomId;
                  console.log('Socket data after setting roomId:', socket.data.roomId);

    socket.emit('room:joined', { roomId: room.roomId, player });
    emitRoomUpdate(io, room.roomId);
});


  socket.on('room:move', async ({ roomId, playerId, move }) => {
  const room = await Room.findOne({ roomId });

  if (room.players.length < 2) {
    console.log("⚠️ Move ignored: waiting for second player");
    return;
  }
  
  const idx = room.players.findIndex(p => p.id === playerId);
  room.players[idx].move = move;

  if (room.players.length === 2 && room.players[0].move && room.players[1].move) {
    room.result.winner = decideWinner(
      room.players[0].move,
      room.players[1].move,
      room.players[0].id,
      room.players[1].id
    );
    room.status = 'finished';
  } else {
    room.status = 'playing';
  }

  await room.save();
  emitRoomUpdate(io, roomId);
});


    // socket.on('room:reset', async ({ roomId }) => {
    //   const room = await Room.findOne({ roomId });
    //   room.players.forEach(p => p.move = null);
    //   room.status = 'ready';
    //   room.result = { winner: null, createdAt: null };
    //   await room.save();
    //   emitRoomUpdate(io, roomId);
    // });
    socket.on("room:reset", async ({ roomId }) => {
    const room = await Room.findOne({ roomId });
    if (!room) return;

    // إعادة تهيئة الغرفة
    room.players.forEach(p => p.move = null);
    room.status = "waiting";
    room.result = { winner: null, createdAt: null };

    await room.save();
    emitRoomUpdate(io, roomId);
    });

    // socket.on('disconnect', async () => {
    //   const room = await Room.findOne({ 'players.socketId': socket.id });
    //   if (room) {
    //     room.players = room.players.filter(p => p.socketId !== socket.id);
    //     room.status = 'waiting';
    //     await room.save();
    //     emitRoomUpdate(io, room.roomId);
    //   }
    // });
    socket.on("disconnect", async () => {
  console.log("❌ Client disconnected:", socket.id);

  const roomId = socket.data.roomId;
  const playerId = socket.data.playerId;

  if (roomId && playerId) {
    const room = await Room.findOne({ roomId });
    if (room) {
      // احذف اللاعب من قائمة اللاعبين
      room.players = room.players.filter(p => p.socketId !== socket.id);

      if (room.players.length === 0) {
        // ✨ إذا ما ظل ولا لاعب -> امسح الغرفة نهائياً
        await Room.deleteOne({ roomId });
        console.log(`🗑️ Room ${roomId} deleted because all players left`);
      } else {
        // إذا باقي لاعب واحد -> رجعها "waiting"
        room.status = "waiting";
        await room.save();
        io.to(roomId).emit("room:update", room);

        console.log(
          `✅ Player ${playerId} removed from Room ${roomId}. Players left: ${room.players.length}`
        );
      }
    }
  }
});



  });
};