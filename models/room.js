const mongoose = require('mongoose');
const { Socket } = require('socket.io');

const roomSchema = new mongoose.Schema({
    roomId: {type : String,  unique: true},
    players : [{
        id : String,
        name : String,
        move : {type: String, enum: ['rock', 'paper', 'scissors', null] , default: null},
        socketId : String
    }],
    status : {type: String, enum: ['waiting', 'ready', 'playing' , 'finished'], default: 'waiting'},
    result : {winner : {type: String, default: null},
    createdAt: { type: Date, default: null }}
})
module.exports = mongoose.model('Room', roomSchema);