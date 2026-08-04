const prisma = require('../prismaClient');

/**
 * Mock authentication middleware.
 * Reads 'x-user-id' and 'x-user-role' headers.
 * If not present, defaults to a mock ADMIN user for testing convenience.
 */
async function mockAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const { config } = require('../config/unifiedConfig');
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(token, config.jwt.secret);
        if (decoded && decoded.id) {
          const user = await prisma.user.findUnique({ where: { id: decoded.id } });
          if (user) {
            req.user = user;
            return next();
          }
        }
      } catch (e) {
        // Fallback to headers if token verification fails
      }
    }

    const userIdHeader = req.headers['x-user-id'];
    const userRoleHeader = req.headers['x-user-role'];

    if (userIdHeader) {
      const parsedId = parseInt(userIdHeader, 10);
      if (!isNaN(parsedId)) {
        const user = await prisma.user.findUnique({
          where: { id: parsedId }
        });
        if (user) {
          req.user = user;
        } else {
          // Allow mock requests with arbitrary user IDs for testing
          req.user = {
            id: parsedId,
            email: `mock-${parsedId}@phenikaa.edu.vn`,
            role: userRoleHeader || 'ADMIN',
            status: 'ACTIVE'
          };
        }
        return next();
      }
    }

    // Default mock user if no valid x-user-id is supplied, defaulting to role specified or ADMIN
    req.user = {
      id: 1, // Assumed default Admin ID
      email: 'admin@phenikaa.edu.vn',
      role: userRoleHeader || 'ADMIN',
      status: 'ACTIVE'
    };
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Authorization middleware.
 * Verifies if the authenticated user has the required role.
 */
function authorize(roles = []) {
  if (typeof roles === 'string') {
    roles = [roles];
  }
  return (req, res, next) => {
    if (!req.user || (roles.length && !roles.includes(req.user.role))) {
      return res.status(403).json({
        status: 'error',
        message: 'Bạn không có quyền thực hiện hành động này'
      });
    }
    next();
  };
}

/**
 * JWT authentication middleware.
 * Verifies the Bearer token in Authorization header, checks if user exists and is not blocked,
 * and sets req.user.
 */
async function authenticateJWT(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'Yêu cầu mã xác thực Bearer token'
      });
    }

    const token = authHeader.split(' ')[1];
    const { config } = require('../config/unifiedConfig');
    const jwt = require('jsonwebtoken');

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch (err) {
      return res.status(401).json({
        status: 'error',
        message: 'Mã xác thực không hợp lệ hoặc đã hết hạn'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { profile: true }
    });

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Người dùng không tồn tại trong hệ thống'
      });
    }

    if (user.status === 'BLOCKED') {
      return res.status(403).json({
        status: 'error',
        message: 'Tài khoản của bạn đã bị khóa'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  mockAuth,
  authorize,
  authenticateJWT
};
