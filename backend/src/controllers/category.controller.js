const prisma = require('../prismaClient');

/**
 * GET /api/admin/categories
 * Retrieves all categories.
 */
async function getCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({
      status: 'success',
      data: categories
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/categories
 * Adds a new category (MAJOR or SKILL).
 * Prevents duplicates (case-insensitive check).
 */
async function createCategory(req, res, next) {
  try {
    let { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        status: 'error',
        message: 'Tên và loại danh mục (MAJOR/SKILL) là bắt buộc'
      });
    }

    name = name.trim();
    type = type.toUpperCase();

    if (type !== 'MAJOR' && type !== 'SKILL') {
      return res.status(400).json({
        status: 'error',
        message: 'Loại danh mục không hợp lệ. Phải là MAJOR hoặc SKILL'
      });
    }

    // Duplicate check
    const allCategories = await prisma.category.findMany({
      select: { name: true }
    });
    const isDuplicate = allCategories.some(
      c => c.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (isDuplicate) {
      return res.status(400).json({
        status: 'error',
        message: 'Tên danh mục này đã tồn tại, vui lòng kiểm tra lại'
      });
    }

    const category = await prisma.category.create({
      data: {
        name,
        type
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Thêm danh mục thành công',
      data: category
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/categories/:id
 * Updates a category's name or type.
 */
async function updateCategory(req, res, next) {
  try {
    const categoryId = parseInt(req.params.id, 10);
    let { name, type } = req.body;

    if (isNaN(categoryId)) {
      return res.status(400).json({ status: 'error', message: 'ID danh mục không hợp lệ' });
    }

    const existing = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy danh mục' });
    }

    const updateData = {};
    if (name && name.trim()) updateData.name = name.trim();
    if (type && ['MAJOR', 'SKILL'].includes(type.toUpperCase())) updateData.type = type.toUpperCase();

    const updated = await prisma.category.update({
      where: { id: categoryId },
      data: updateData
    });

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật danh mục thành công',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/categories/:id
 * Deletes a category.
 */
async function deleteCategory(req, res, next) {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return res.status(400).json({ status: 'error', message: 'ID danh mục không hợp lệ' });
    }

    const existing = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy danh mục' });
    }

    await prisma.category.delete({ where: { id: categoryId } });

    return res.status(200).json({
      status: 'success',
      message: 'Xóa danh mục thành công'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};

