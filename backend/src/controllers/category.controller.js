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

module.exports = {
  getCategories,
  createCategory
};
