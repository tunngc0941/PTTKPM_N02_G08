const prisma = require('../prismaClient');

/**
 * Log an audit action to the database.
 * @param {Object} req - The Express request object to extract IP.
 * @param {Object} options - Options containing userId, action, entity, entityId, details.
 */
async function logAuditAction(req, { userId, action, entity, entityId, details }) {
  try {
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || null;
    
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action: action,
        entity: entity || null,
        entityId: entityId || null,
        ipAddress: ipAddress,
        details: details || null,
      }
    });
  } catch (error) {
    console.error('Lỗi khi ghi Audit Log:', error);
    // Tùy theo thiết kế, ta có thể throw error hoặc bỏ qua nếu không muốn block tác vụ chính
  }
}

module.exports = {
  logAuditAction
};
