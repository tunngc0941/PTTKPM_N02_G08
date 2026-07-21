const prisma = require('../prismaClient');

/**
 * POST /api/messages
 * Gửi tin nhắn giữa 2 người dùng.
 */
async function sendMessage(req, res, next) {
  try {
    const sender_id = req.user.id;
    const { receiver_id, content } = req.body;

    if (!receiver_id || !content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp receiver_id và nội dung tin nhắn'
      });
    }

    const recvId = parseInt(receiver_id, 10);
    if (isNaN(recvId)) {
      return res.status(400).json({
        status: 'error',
        message: 'receiver_id phải là số nguyên'
      });
    }

    // Kiểm tra receiver tồn tại
    const receiver = await prisma.user.findUnique({
      where: { id: recvId }
    });

    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Người nhận tin nhắn không tồn tại'
      });
    }

    const message = await prisma.message.create({
      data: {
        sender_id,
        receiver_id: recvId,
        content: content.trim()
      },
      include: {
        sender: {
          select: { id: true, email: true, role: true }
        },
        receiver: {
          select: { id: true, email: true, role: true }
        }
      }
    });

    // Phát sự kiện Socket.io thời gian thực (nếu ứng dụng khởi tạo socket.io)
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${recvId}`).emit('new_message', message);
      io.to(`user_${sender_id}`).emit('new_message', message);
    }

    return res.status(201).json({
      status: 'success',
      message: 'Gửi tin nhắn thành công',
      data: message
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/messages
 * Tải lịch sử nhắn tin giữa người dùng đang đăng nhập và user (with_user_id).
 */
async function getMessages(req, res, next) {
  try {
    const currentUserId = req.user.id;
    const { with_user_id } = req.query;

    if (!with_user_id) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng truyền với query parameter with_user_id'
      });
    }

    const withUserId = parseInt(with_user_id, 10);
    if (isNaN(withUserId)) {
      return res.status(400).json({
        status: 'error',
        message: 'with_user_id phải là số nguyên'
      });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { sender_id: currentUserId, receiver_id: withUserId },
          { sender_id: withUserId, receiver_id: currentUserId }
        ]
      },
      orderBy: {
        created_at: 'asc'
      },
      include: {
        sender: {
          select: { id: true, email: true, role: true }
        },
        receiver: {
          select: { id: true, email: true, role: true }
        }
      }
    });

    return res.status(200).json({
      status: 'success',
      data: messages
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  sendMessage,
  getMessages
};
