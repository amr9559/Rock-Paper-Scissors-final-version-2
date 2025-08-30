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


// Graceful Shutdown function
const gracefulShutdown = async (signal) => {
  try {
    console.log(`\n⚠️ ${signal} received - starting graceful shutdown...`);

    // Stop accepting new connections and wait for existing ones to finish
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      console.log("✅ Server stopped accepting new connections.");
    }

    // Close MongoDB connection if open
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log("✅ MongoDB connection closed.");
    }

    console.log("🛑 Graceful shutdown complete.");
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
};

// -----------------------------
// Termination signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));   // Ctrl+C
process.on('SIGTERM', () => gracefulShutdown('SIGTERM')); // Platform stop