// const connectDB = require('./config/db')
// require('dotenv').config();
// const express = require('express')
// const app = express();
// const port = process.env.PORT;

require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const app = require('./app');
const roomSocket = require('./sockets/roomSocket');

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

roomSocket(io);

const port = process.env.PORT || 3000;
const start = async () => {
    try{
    await connectDB(process.env.MONGO_URI)
    console.log('✅ Connected to MongoDB....');
    server.listen(port, () => console.log(`Server is listening on port ${port}...`));
    }catch(e){
        console.error('MongoDB connection error:', e);
        process.exit(1);
    }
}
start();
