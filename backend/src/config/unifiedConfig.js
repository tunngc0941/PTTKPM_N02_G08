require('dotenv').config();

const config = {
  port: process.env.PORT || 5000,
  jwt: {
    secret: process.env.JWT_SECRET || 'phenikaa-mentor-secret-key-xyz-789',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  }
};

module.exports = { config };
