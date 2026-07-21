const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const adminRoutes = require('./src/routes/admin.routes');
const mentorRoutes = require('./src/routes/mentor.routes');
const connectionRoutes = require('./src/routes/connection.routes');
const availabilityRoutes = require('./src/routes/availability.routes');
const bookingRoutes = require('./src/routes/booking.routes');
const messageRoutes = require('./src/routes/message.routes');
const reviewRoutes = require('./src/routes/review.routes');
const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// Lưu socket.io instance vào app context
app.set('io', io);

// Socket.io Connection & Room Handling
io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) {
    socket.join(`user_${userId}`);
  }

  socket.on('join_room', (roomName) => {
    socket.join(roomName);
  });
});

app.get('/', (req, res) => {
  res.send('Backend Server đang chạy ngon lành!');
});

// Register Auth and User API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Register Admin API routes
app.use('/api/admin', adminRoutes);

// Register Mentor and Connection API routes
app.use('/api', mentorRoutes);
app.use('/api', connectionRoutes);

// Register Mentoring Step 4 API routes
app.use('/api/availabilities', availabilityRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error Details:', err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi hệ thống nghiêm trọng';
  
  return res.status(statusCode).json({
    status: 'error',
    message
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server Backend đang chạy tại http://localhost:${PORT}`);
  });
}

module.exports = { app, server };