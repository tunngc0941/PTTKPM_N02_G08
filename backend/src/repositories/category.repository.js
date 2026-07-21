const prisma = require('../prismaClient');

class CategoryRepository {
  async findById(id) {
    return prisma.category.findUnique({
      where: { id }
    });
  }

  async findByIds(ids) {
    if (!ids || ids.length === 0) return [];
    return prisma.category.findMany({
      where: {
        id: {
          in: ids
        }
      }
    });
  }
}

module.exports = new CategoryRepository();
