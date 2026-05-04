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
const onlineUsers = new Map(); // socket.id -> userId

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // User joins — mark as online
  socket.on('join', ({ userId }) => {
    onlineUsers.set(socket.id, userId);
    // Broadcast updated unique online list to everyone
    const uniqueUsers = [...new Set(onlineUsers.values())];
    io.emit('online_users', uniqueUsers);
    console.log(`👤 User ${userId} joined. Total online: ${uniqueUsers.length}`);
  });

  // Message relay
  socket.on('send_message', (message) => {
    const receiverId =
      typeof message.receiver === 'object'
        ? message.receiver._id
        : message.receiver;
    const senderId =
      typeof message.sender === 'object'
        ? message.sender._id
        : message.sender;

    // Send to ALL sockets belonging to receiver
    for (const [sId, uId] of onlineUsers.entries()) {
      if (uId === receiverId) {
        io.to(sId).emit('receive_message', message);
      }
    }
    // Echo back to ALL sockets belonging to sender (handles multiple tabs)
    for (const [sId, uId] of onlineUsers.entries()) {
      if (uId === senderId) {
        io.to(sId).emit('receive_message', message);
      }
    }
  });

  // Read receipt relay
  socket.on('mark_read', ({ senderId, receiverId }) => {
    // Forward to ALL sockets belonging to sender
    for (const [sId, uId] of onlineUsers.entries()) {
      if (uId === senderId) {
        io.to(sId).emit('messages_read', { senderId, receiverId });
      }
    }
  });

  // User disconnects
  socket.on('disconnect', () => {
    const userId = onlineUsers.get(socket.id);
    if (userId) {
      onlineUsers.delete(socket.id);
      const uniqueUsers = [...new Set(onlineUsers.values())];
      io.emit('online_users', uniqueUsers);
      console.log(`❌ User ${userId} disconnected. Total online: ${uniqueUsers.length}`);
    }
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
