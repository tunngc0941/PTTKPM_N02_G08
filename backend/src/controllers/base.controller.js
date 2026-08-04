class BaseController {
  handleSuccess(res, data, message = 'Thao tác thành công', statusCode = 200) {
    return res.status(statusCode).json({
      status: 'success',
      message,
      data
    });
  }

  handleError(error, res, actionName) {
    console.error(`[Error in ${actionName}]:`, error);
    
    // Zod Validation Error handling
    if (error.name === 'ZodError') {
      const issues = error.issues || error.errors || [];
      const firstMessage = issues[0]?.message || 'Dữ liệu đầu vào không hợp lệ';
      return res.status(400).json({
        status: 'error',
        message: firstMessage
      });
    }

    const statusCode = error.statusCode || 500;
    const message = error.message || 'Lỗi hệ thống nghiêm trọng';
    
    return res.status(statusCode).json({
      status: 'error',
      message
    });
  }
}

module.exports = BaseController;
