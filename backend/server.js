import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';
import connectDB from './src/config/db.js';
import authRoutes from './src/routes/auth.js';
import listingRoutes from './src/routes/listings.js';
import searchRoutes from './src/routes/search.js';
import paymentRoutes from './src/routes/payments.js';
import { initChat } from './src/socket/chat.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const io = new SocketIOServer(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] }
});

// DB connection (optional)
const useMemory = (process.env.USE_MEMORY_DB || 'true').toLowerCase() === 'true';
if (!useMemory) {
  await connectDB();
} else {
  console.log('[Backend] Running in memory mode (no MongoDB).');
}

// Middleware
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/payments', paymentRoutes);

// Socket.io chat
initChat(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
