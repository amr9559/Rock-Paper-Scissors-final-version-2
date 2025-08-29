
const e = require("cors");
const Room = require("../models/room");
async function emitRoomUpdate(io, roomId) {
    const room = await Room.findOne({ roomId }).lean();
    if (room) io.to(roomId).emit('room:update', room); // io.to(send ubdate to all players in the room)
}

module.exports= emitRoomUpdate;