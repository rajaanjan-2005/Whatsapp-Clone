require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const connectDB = require('./config/db');
const User = require('./models/User');
const userRoutes = require('./routes/user.routes');
const messageRoutes = require('./routes/message.routes');

// ─── App Setup ───────────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

// ─── Socket.IO ───────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ─── Seed Demo Users ──────────────────────────────────────────────────────────
async function seedUsers() {
  const demoUsers = ['Alice', 'Bob', 'Charlie'];
  for (const username of demoUsers) {
    await User.findOneAndUpdate(
      { username },
      { username },
      { upsert: true, new: true }
    );
  }
  console.log('✅ Demo users seeded: Alice, Bob, Charlie');
}

// ─── Socket.IO Events ────────────────────────────────────────────────────────
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // User joins — mark as online
  socket.on('join', ({ userId }) => {
    onlineUsers.set(userId, socket.id);
    // Broadcast updated online list to everyone
    io.emit('online_users', Array.from(onlineUsers.keys()));
    console.log(`👤 User ${userId} is online`);
  });

  // Message relay — save was already done via REST, just forward
  socket.on('send_message', (message) => {
    const receiverId =
      typeof message.receiver === 'object'
        ? message.receiver._id
        : message.receiver;

    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      // Push to receiver
      io.to(receiverSocketId).emit('receive_message', message);
    }
    // Echo back to sender (handles multiple tabs / confirm delivery)
    socket.emit('receive_message', message);
  });

  // Read receipt relay: receiver tells server "I read sender's messages"
  // Server forwards to sender so their ticks turn blue
  socket.on('mark_read', ({ senderId, receiverId }) => {
    const senderSocketId = onlineUsers.get(senderId);
    if (senderSocketId) {
      io.to(senderSocketId).emit('messages_read', { senderId, receiverId });
    }
  });

  // User disconnects
  socket.on('disconnect', () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    io.emit('online_users', Array.from(onlineUsers.keys()));
    console.log(`❌ Socket disconnected: ${socket.id}`);
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  seedUsers();
  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});
