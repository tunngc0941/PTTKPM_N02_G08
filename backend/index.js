const express = require('express');
const cors = require('cors');
require('dotenv').config();

const adminRoutes = require('./src/routes/admin.routes');
const mentorRoutes = require('./src/routes/mentor.routes');
const connectionRoutes = require('./src/routes/connection.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend Server đang chạy ngon lành!');
});

// Register Admin API routes
app.use('/api/admin', adminRoutes);

// Register Mentor and Connection API routes
app.use('/api', mentorRoutes);
app.use('/api', connectionRoutes);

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server Backend đang chạy tại http://localhost:${PORT}`);
});